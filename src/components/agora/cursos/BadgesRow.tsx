import { useTranslations } from "next-intl";
import { useAgoraProgress } from "@/lib/agora/progress-context";

type BadgeSlot = {
  id: "forjador-de-talos" | "detective-de-datos" | "entrenador-de-ia" | "leyenda-del-agora";
  earned: boolean;
  icon: React.ReactNode;
};

const LOCK_ICON = (
  <>
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </>
);

export default function BadgesRow() {
  const t = useTranslations("agora");
  const { progress } = useAgoraProgress();

  const slots: BadgeSlot[] = [
    {
      id: "forjador-de-talos",
      earned: progress.badges.talos,
      icon: <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z" />,
    },
    {
      id: "detective-de-datos",
      earned: progress.badges.caso,
      icon: (
        <>
          <circle cx="10" cy="10" r="6" />
          <path d="M15 15l6 6" />
        </>
      ),
    },
    {
      id: "entrenador-de-ia",
      earned: progress.badges.arbolito,
      icon: <path d="M12 2l-5 7h3l-5 7h14l-5-7h3z" />,
    },
    {
      id: "leyenda-del-agora",
      earned: progress.badges.leyenda,
      icon: <path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z" />,
    },
  ];

  return (
    <section className="agora-insignias">
      <h2>{t("cursos.insigniasTitulo")}</h2>
      <div className="agora-insignias__fila">
        {slots.map((slot) => (
          <div
            key={slot.id}
            className={`agora-insignias__slot${slot.earned ? " agora-insignias__slot--ganada" : ""}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {slot.earned ? slot.icon : LOCK_ICON}
            </svg>
            <div>
              <span className="agora-insignias__nombre">{t(`badges.${slot.id}`)}</span>
              {!slot.earned && <span className="agora-insignias__estado">{t("cursos.insigniaPendiente")}</span>}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
