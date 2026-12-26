import { AlertTriangle, RefreshCw, X } from 'lucide-react';

export interface DisplayError {
  code?: string;
  title: string;
  message: string;
  actionHint?: string;
  retryable?: boolean;
}

interface ErrorBannerProps {
  error: DisplayError;
  onRetry?: () => void;
  onDismiss?: () => void;
  retryLabel?: string;
}

export function ErrorBanner({
  error,
  onRetry,
  onDismiss,
  retryLabel = 'Try again',
}: ErrorBannerProps) {
  const isConfigError =
    error.code === 'MISSING_API_KEY' || error.code === 'INVALID_API_KEY';

  return (
    <div
      role="alert"
      className={`rounded-2xl border p-5 sm:p-6 ${
        isConfigError
          ? 'border-[#D9BE82] bg-[#FCF7E8] text-[#29251F]'
          : 'border-[#E6B898] bg-[#FCF2EA] text-[#29251F]'
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div
            className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
              isConfigError
                ? 'bg-[#F2C56D]/45 text-[#4C356F]'
                : 'bg-[#EF8C43]/20 text-[#9B4D18]'
            }`}
          >
            <AlertTriangle className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#827B70]">
              {isConfigError ? 'Configuration required' : 'Action needed'}
              {error.code ? ` · ${error.code.replace(/_/g, ' ').toLowerCase()}` : ''}
            </p>
            <h3 className="mt-1 font-display text-lg font-semibold leading-snug text-[#29251F]">
              {error.title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4C453D]">
              {error.message}
            </p>
            {error.actionHint && (
              <p className="mt-2.5 text-sm font-medium text-[#4C356F]">
                Next step: <span className="font-normal text-[#29251F]">{error.actionHint}</span>
              </p>
            )}
            {onRetry && error.retryable && (
              <button
                type="button"
                onClick={onRetry}
                className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#4C356F] px-4 py-2 text-sm font-medium text-[#FFFDF9] transition-colors hover:bg-[#3B2858] whitespace-nowrap shrink-0"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                {retryLabel}
              </button>
            )}
          </div>
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss message"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#827B70] transition-colors hover:bg-[#29251F]/5 hover:text-[#29251F]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
