import { useTranslations } from "next-intl";
import { useAgoraProgress } from "@/lib/agora/progress-context";

// "Nivel" es puramente cosmético (sube con la XP total) y distinto del
// "rango" por curso (Aprendiz/Agente/Leyenda) — ver lib/agora/catalog.ts.
// Ninguno de los dos desbloquea nada: cursos.md es explícito en que la XP
// global "no desbloquea nada".
export default function TopStatsBar() {
  const t = useTranslations("agora.cursos");
  const { globalLevel, totalXp, totalStars } = useAgoraProgress();

  return (
    <div className="agora-stats-bar">
      <div className="agora-stats-bar__pastilla agora-stats-bar__pastilla--nivel">
        <span className="agora-stats-bar__nivel-numero">{globalLevel}</span>
        <span>{t("nivel")}</span>
      </div>
      <div className="agora-stats-bar__pastilla">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"
            fill="#ffd23f"
            stroke="#a86b00"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
        <span>{totalStars}</span>
      </div>
      <div className="agora-stats-bar__pastilla">
        <span className="agora-stats-bar__xp-numero">{totalXp}</span>
        <span>{t("xpTotal")}</span>
      </div>
    </div>
  );
}
