"use client";
import { useQuery } from "@tanstack/react-query";
import { souvenirService } from "@/services/souvenirService";
import { useTranslation } from "@/context/LanguageContext";
import type { Souvenir } from "@/types/souvenir";

export default function SouvenirRecentStock({
  onDetail,
}: {
  onDetail: (item: Souvenir) => void;
}) {
  const { t, locale } = useTranslation();
  const query = useQuery({
    queryKey: ["souvenirs", "additions", "recent"],
    queryFn: () => souvenirService.getStockAdditions({ per_page: 8 }),
  });
  return (
    <aside className="self-start rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] shadow-xs">
      <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800">
        <div>
          <h2 className="font-bold text-sm text-gray-900 dark:text-white">
            {t("souvenirFlow.recentStock")}
          </h2>
          <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
            {t("souvenirFlow.recentHint")}
          </p>
        </div>
      </div>

      <div className="divide-y divide-gray-100 dark:divide-gray-800/60">
        {query.isLoading ? (
          <p className="py-4 text-xs text-gray-500 text-center">{t("common.processing")}</p>
        ) : query.isError ? (
          <p className="py-4 text-xs text-red-500 text-center">
            {t("souvenirOps.loadFailed")}
          </p>
        ) : !query.data?.data.length ? (
          <p className="py-6 text-xs text-gray-400 text-center italic">
            {t("souvenirOps.noHistory")}
          </p>
        ) : (
          query.data.data.map((entry) => (
            <div key={entry.id} className="py-3 hover:bg-gray-50/50 dark:hover:bg-gray-800/30 rounded-xl px-1.5 transition-colors">
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  disabled={!entry.souvenir}
                  onClick={() => entry.souvenir && onDetail(entry.souvenir)}
                  className="text-left text-xs font-semibold text-gray-900 hover:text-brand-600 dark:text-white dark:hover:text-brand-400 line-clamp-1 cursor-pointer"
                >
                  {entry.souvenir?.souvenir_name?.name ||
                    entry.souvenir?.souvenirName?.name ||
                    "—"}
                </button>
                <span className="shrink-0 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full">
                  +{entry.qty}
                </span>
              </div>
              <p className="text-[11px] text-gray-400 mt-1 flex items-center justify-between">
                <span>
                  {new Date(entry.date).toLocaleDateString(
                    locale === "id" ? "id-ID" : "en-GB",
                    { day: 'numeric', month: 'short', year: 'numeric' }
                  )}
                </span>
                <span className="truncate max-w-[120px] text-right text-gray-500 dark:text-gray-400 font-medium">
                  {entry.creator?.name || entry.creator?.first_name || "—"}
                </span>
              </p>
              {entry.notes && (
                <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/40 p-1.5 rounded-lg border border-gray-100 dark:border-gray-800">
                  {entry.notes}
                </p>
              )}
            </div>
          ))
        )}
      </div>
    </aside>
  );
}
