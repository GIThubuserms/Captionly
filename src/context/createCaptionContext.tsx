import { DEFAULT_DETAILS } from "@/constants";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { ImagePickerAsset } from "expo-image-picker";
import { randomUUID } from "expo-crypto";
import { useAuth } from "@/context/authContext";
import * as captionService from "@/services/caption/captionservice";
import { prepareCaptionImage } from "@/utils/prepareCaptionImage";
import type {
  Allowance,
  Caption,
  CaptionDetails,
  GenerationResult,
} from "@/types/caption";

type GenerationStatus = "idle" | "preparing" | "generating" | "ready" | "error";
type DraftContext = {
  photo: ImagePickerAsset | null;
  setPhoto: (photo: ImagePickerAsset | null) => void;
  details: CaptionDetails;
  setDetail: (key: keyof CaptionDetails, value: string) => void;
  captions: Caption[];
  results: Caption[];
  loading: boolean;
  loadError: string;
  error: string;
  status: GenerationStatus;
  allowance: Allowance | null;
  savingId: string | null;
  generateCaptions: () => Promise<void>;
  cancelGeneration: () => void;
  refreshCaptions: () => Promise<void>;
  updateCaption: (id: string, text: string) => Promise<void>;
  toggleFavorite: (id: string) => Promise<void>;
};
const CreateCaptionContext = createContext<DraftContext | null>(null);

export function CreateCaptionProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  return (
    <AccountCaptionProvider key={user?.id ?? "signed-out"} userId={user?.id}>
      {children}
    </AccountCaptionProvider>
  );
}

function AccountCaptionProvider({
  children,
  userId,
}: {
  children: ReactNode;
  userId?: string;
}) {
  const [photo, savePhoto] = useState<ImagePickerAsset | null>(null);
  const [details, setDetails] = useState<CaptionDetails>(DEFAULT_DETAILS);
  const [captions, setCaptions] = useState<Caption[]>([]);
  const [resultIds, setResultIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(!!userId);
  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState<GenerationStatus>("idle");
  const [allowance, setAllowance] = useState<Allowance | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const requestId = useRef<string | null>(null);
  const controller = useRef<AbortController | null>(null);
  const accountId = useRef(userId);

  // Account data is shared by Home, Results, History and Edit, and cleared on logout.
  useEffect(() => {
    let active = true;
    accountId.current = userId;
    if (userId) {
      Promise.all([captionService.getCaptions(), captionService.getAllowance()])
        .then(([saved, usage]) => {
          if (active) {
            setCaptions(saved);
            setAllowance(usage);
          }
        })
        .catch((error: Error) => {
          if (active) setLoadError(error.message);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }
    return () => {
      active = false;
      accountId.current = undefined;
      controller.current?.abort();
    };
  }, [userId]);

  const resetAt = allowance?.resetAt;
  useEffect(() => {
    if (!resetAt) return;
    const timer = setTimeout(
      () => {
        captionService
          .getAllowance()
          .then((usage) => {
            if (accountId.current) setAllowance(usage);
          })
          .catch(() => {});
      },
      Math.max(1000, new Date(resetAt).getTime() - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [resetAt]);

  function setPhoto(value: ImagePickerAsset | null) {
    savePhoto(value);
    requestId.current = null;
  }
  function setDetail(key: keyof CaptionDetails, value: string) {
    setDetails((current) => ({ ...current, [key]: value }));
    requestId.current = null;
  }
  function acceptResults(result: GenerationResult) {
    setCaptions((current) => [
      ...result.captions,
      ...current.filter(
        (caption) => !result.captions.some((saved) => saved.id === caption.id),
      ),
    ]);
    setResultIds(result.captions.map((caption) => caption.id));
    setAllowance({ remaining: result.remaining, resetAt: result.resetAt });
    setStatus("ready");
    requestId.current = null;
  }

  async function generateCaptions() {
    if (controller.current) return; // Prevent double taps from starting two requests.
    if (!userId || !photo) {
      setError("Sign in and choose a photo first.");
      setStatus("error");
      return;
    }
    const owner = userId;
    const operation = new AbortController();
    controller.current = operation;
    setError("");
    setStatus("preparing");
    const isCurrent = () =>
      accountId.current === owner &&
      controller.current === operation &&
      !operation.signal.aborted;
    try {
      // Recover a previous request before consuming another generation.
      if (requestId.current) {
        const previous = await captionService.getGeneration(requestId.current);
        if (!isCurrent()) return;
        if (previous?.status === "succeeded") {
          acceptResults(previous.result);
          return;
        }
        if (previous?.status === "pending")
          throw new Error(
            "Your previous request is still running. Check again shortly.",
          );
        requestId.current = null;
      }
      const image = await prepareCaptionImage(photo);
      if (!isCurrent()) return;
      requestId.current = randomUUID();
      setStatus("generating");
      const result = await captionService.generateCaptions(
        { requestId: requestId.current, image, details },
        operation.signal,
      );
      if (isCurrent()) acceptResults(result);
    } catch (error) {
      if (!isCurrent()) return;
      // A lost response may already have saved captions. Never blindly repeat the AI call.
      if (requestId.current) {
        try {
          const previous = await captionService.getGeneration(
            requestId.current,
          );
          if (!isCurrent()) return;
          if (previous?.status === "succeeded") {
            acceptResults(previous.result);
            return;
          }
          if (!previous || previous.status === "failed")
            requestId.current = null;
        } catch {
          /* Preserve the request ID so Retry checks it again. */
        }
      }
      if (isCurrent()) {
        setError(
          error instanceof Error
            ? error.message
            : "Could not generate captions. Please retry.",
        );
        setStatus("error");
        try {
          const usage = await captionService.getAllowance();
          if (isCurrent()) setAllowance(usage);
        } catch {
          /* Keep the last known allowance. */
        }
      }
    } finally {
      if (controller.current === operation) controller.current = null;
    }
  }

  function cancelGeneration() {
    controller.current?.abort();
    controller.current = null;
    setStatus("idle");
  }
  async function refreshCaptions() {
    const owner = accountId.current;
    if (!owner) return;
    setLoading(true);
    setLoadError("");
    try {
      const [saved, usage] = await Promise.all([
        captionService.getCaptions(),
        captionService.getAllowance(),
      ]);
      if (accountId.current === owner) {
        setCaptions(saved);
        setAllowance(usage);
      }
    } catch (error) {
      if (accountId.current === owner)
        setLoadError(
          error instanceof Error ? error.message : "Could not load captions.",
        );
    } finally {
      if (accountId.current === owner) setLoading(false);
    }
  }
  async function updateCaption(id: string, text: string) {
    const owner = accountId.current;
    setSavingId(id);
    try {
      const saved = await captionService.updateCaption(id, text);
      if (accountId.current === owner)
        setCaptions((current) =>
          current.map((caption) => (caption.id === id ? saved : caption)),
        );
    } finally {
      if (accountId.current === owner) setSavingId(null);
    }
  }
  async function toggleFavorite(id: string) {
    const caption = captions.find((item) => item.id === id);
    if (!caption || savingId) return;
    const owner = accountId.current;
    setSavingId(id);
    try {
      const saved = await captionService.updateFavorite(id, !caption.favorite);
      if (accountId.current === owner)
        setCaptions((current) =>
          current.map((item) => (item.id === id ? saved : item)),
        );
    } finally {
      if (accountId.current === owner) setSavingId(null);
    }
  }
  const results = resultIds
    .map((id) => captions.find((caption) => caption.id === id))
    .filter((caption): caption is Caption => !!caption);
  return (
    <CreateCaptionContext.Provider
      value={{
        photo,
        setPhoto,
        details,
        setDetail,
        captions,
        results,
        loading,
        loadError,
        error,
        status,
        allowance,
        savingId,
        generateCaptions,
        cancelGeneration,
        refreshCaptions,
        updateCaption,
        toggleFavorite,
      }}
    >
      {children}
    </CreateCaptionContext.Provider>
  );
}

export function useCreateCaption() {
  const context = useContext(CreateCaptionContext);
  if (!context) throw new Error("Use this hook inside CreateCaptionProvider.");
  return context;
}
