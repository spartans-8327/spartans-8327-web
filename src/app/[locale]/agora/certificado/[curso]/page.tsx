"use client";

import { use, useEffect, useRef, useState } from "react";
import { notFound } from "next/navigation";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useAgoraProgress } from "@/lib/agora/progress-context";
import { COURSE_IDS, COURSES, getCourseMaxStars, getCourseMinutes, type CourseId } from "@/lib/agora/catalog";
import { useScaleToFit } from "@/lib/agora/use-scale-to-fit";
import { downloadCertificatePdf } from "@/lib/agora/certificate-pdf";
import { getCertificateLock, lockCertificateName, markCertificateSent, type CertificateLock } from "@/lib/agora/certificates-storage";
import { reportCertificateIssued } from "@/lib/agora/impact";
import CertificateArt, { CERT_DESIGN_WIDTH, CERT_DESIGN_HEIGHT } from "@/components/agora/certificado/CertificateArt";
import BackToSiteLink from "@/components/agora/BackToSiteLink";
import AgoraNavBar from "@/components/agora/AgoraNavBar";

const COURSE_FILE_LABEL: Record<CourseId, string> = { talos: "Talos", caso: "Expediente8327", arbolito: "Arbolito" };
const NAME_MAX_LENGTH = 60;

function isCourseId(value: string): value is CourseId {
  return (COURSE_IDS as readonly string[]).includes(value);
}

function formatDateEs(iso?: string): string {
  const d = iso ? new Date(iso) : new Date();
  return new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "long", year: "numeric" }).format(isNaN(d.getTime()) ? new Date() : d);
}

export default function CertificadoCursoPage({ params }: { params: Promise<{ curso: string }> }) {
  const { curso } = use(params);
  if (!isCourseId(curso)) notFound();
  // TypeScript no propaga el estrechamiento de un type guard hacia closures
  // anidadas (como handleDownload, más abajo) — con esta constante con tipo
  // explícito sí queda bien tipado en todo el componente.
  const courseId: CourseId = curso;

  const t = useTranslations("agora.certificado");
  const tCursos = useTranslations("agora.cursos");
  const tBadges = useTranslations("agora.badges");
  const { progress, getCourseStars, getCourseRank, isCourseComplete } = useAgoraProgress();

  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [lock, setLock] = useState<CertificateLock | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [pendingName, setPendingName] = useState("");

  const artRef = useRef<HTMLDivElement>(null);
  const { containerRef, scale } = useScaleToFit(CERT_DESIGN_WIDTH);

  const complete = isCourseComplete(courseId);
  const folio = progress.courses[courseId].folio ?? "";

  // El candado solo vale si su folio coincide con el folio ACTUAL del curso:
  // si alguien reinició su progreso y lo rehizo, el folio cambió y puede
  // volver a escribir su nombre (ver certificates-storage.ts).
  useEffect(() => {
    const stored = getCertificateLock(courseId);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hidratación única desde localStorage
    setLock(stored && stored.folio === folio ? stored : null);
  }, [courseId, folio]);

  async function runDownload() {
    if (!artRef.current) return;
    setError(null);
    setDownloading(true);
    try {
      await downloadCertificatePdf(
        artRef.current,
        CERT_DESIGN_WIDTH,
        CERT_DESIGN_HEIGHT,
        `Certificado-Agora-${COURSE_FILE_LABEL[courseId]}.pdf`
      );
    } finally {
      setDownloading(false);
    }
  }

  function handleDownloadClick() {
    if (lock) {
      void runDownload();
      return;
    }
    const trimmed = name.trim();
    if (!trimmed) {
      setError(t("nombreVacio"));
      return;
    }
    setPendingName(trimmed);
    setConfirming(true);
  }

  async function handleConfirmDownload() {
    const newLock = lockCertificateName(courseId, folio, pendingName);
    setLock(newLock);
    setConfirming(false);
    await runDownload();
    if (!newLock.enviado) {
      reportCertificateIssued(courseId, folio);
      markCertificateSent(courseId);
      setLock((prev) => (prev && prev.folio === newLock.folio ? { ...prev, enviado: true } : prev));
    }
  }

  if (!complete) {
    return (
      <div className="agora__pantalla agora-ajustes">
        <div className="agora-ajustes__centro">
          <div className="agora-ajustes__tarjeta" style={{ alignItems: "center", textAlign: "center" }}>
            <h1>{tCursos(`${courseId}.nombre`)}</h1>
            <p>{t("cursoPendiente")}</p>
            <Link href="/agora/certificado" className="agora__btn agora__btn--secundario">
              {t("volver")}
            </Link>
          </div>
        </div>
        <AgoraNavBar />
      </div>
    );
  }

  const starsEarned = getCourseStars(courseId);
  const starsMax = getCourseMaxStars(courseId);
  const rank = getCourseRank(courseId);
  const badgeLabel = tBadges(COURSES[courseId].badgeId);
  const minutes = getCourseMinutes(courseId);
  // La fecha es la del último nivel requerido que se terminó, no la de hoy.
  const requeridos = COURSES[courseId].levels.filter((l) => l.required !== false);
  const ultimo = requeridos[requeridos.length - 1];
  const fechaIso = progress.courses[courseId].levels[ultimo.id]?.completedAt;
  const displayName = lock ? lock.nombre : name;

  return (
    <div className="agora__pantalla agora-certificado">
      <div className="agora-certificado__centro">
        <div className="agora-cursos__encabezado">
          <BackToSiteLink />
        </div>

        <div ref={containerRef} className="agora-certificado__escala" style={{ height: CERT_DESIGN_HEIGHT * scale }}>
          <div style={{ width: CERT_DESIGN_WIDTH, transform: `scale(${scale})`, transformOrigin: "top left" }}>
            <CertificateArt
              ref={artRef}
              courseId={courseId}
              name={displayName.trim()}
              dateLabel={formatDateEs(fechaIso)}
              folio={folio}
              starsEarned={starsEarned}
              starsMax={starsMax}
              rank={rank}
              badgeLabel={badgeLabel}
              minutes={minutes}
            />
          </div>
        </div>

        <div className="agora-certificado__controles">
          <label className="agora-certificado__campo">
            <span>{t("nombreLabel")}</span>
            <input
              type="text"
              value={displayName}
              maxLength={NAME_MAX_LENGTH}
              readOnly={!!lock}
              onChange={(e) => {
                if (lock) return;
                setName(e.target.value);
                setError(null);
              }}
              placeholder={t("nombrePlaceholder")}
            />
          </label>
          <p className="agora-certificado__ayuda">{t("nombreAyuda")}</p>
          {lock && <p className="agora-certificado__fijo-aviso">{t("nombreFijoAviso", { nombre: lock.nombre })}</p>}
          {error && <p className="agora-certificado__error">{error}</p>}

          {confirming && !lock && (
            <div className="agora-certificado__confirmacion" role="alertdialog" aria-labelledby="confirmar-nombre-titulo">
              <p id="confirmar-nombre-titulo" className="agora-certificado__confirmacion-titulo">
                {t("confirmarTitulo")}
              </p>
              <p>{t("confirmarCuerpo", { nombre: pendingName })}</p>
              <div className="agora-certificado__confirmacion-botones">
                <button type="button" className="agora__btn" onClick={() => void handleConfirmDownload()}>
                  {t("confirmarSi")}
                </button>
                <button type="button" className="agora__btn agora__btn--secundario" onClick={() => setConfirming(false)}>
                  {t("confirmarCorregir")}
                </button>
              </div>
            </div>
          )}

          <div className="agora-certificado__botones">
            <button type="button" className="agora__btn" onClick={handleDownloadClick} disabled={downloading || confirming}>
              {downloading ? t("descargando") : t("descargarBoton")}
            </button>
            <Link href="/agora/certificado" className="agora__btn agora__btn--secundario">
              {t("volver")}
            </Link>
          </div>
        </div>
      </div>

      <AgoraNavBar />
    </div>
  );
}
