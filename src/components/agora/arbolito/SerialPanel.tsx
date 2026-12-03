"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import type { TreeState } from "./ui";

// Tipos mínimos de Web Serial (no vienen en lib.dom de TypeScript).
type SerialPortLike = {
  open(o: { baudRate: number }): Promise<void>;
  close(): Promise<void>;
  writable: WritableStream<Uint8Array> | null;
};
type SerialNav = { serial?: { requestPort(): Promise<SerialPortLike> } };

export const ARDUINO_SKETCH = `// Árbol de Navidad con visión artificial — Arduino UNO + tira WS2812B
// Librería: Adafruit NeoPixel (Administrar bibliotecas > "Adafruit NeoPixel")
#include <Adafruit_NeoPixel.h>

#define PIN_TIRA 6
#define NUM_LEDS 8
Adafruit_NeoPixel tira(NUM_LEDS, PIN_TIRA, NEO_GRB + NEO_KHZ800);

char modo = '0';          // '0' apagado, '1' luces, '2' fiesta
unsigned long ultimo = 0;
int paso = 0;

void setup() {
  Serial.begin(9600);
  tira.begin();
  tira.show();
}

void loop() {
  while (Serial.available() > 0) {
    char c = Serial.read();
    if (c == '0' || c == '1' || c == '2') modo = c;
  }

  if (modo == '0') {
    tira.clear();
  } else if (modo == '1') {
    for (int i = 0; i < NUM_LEDS; i++) tira.setPixelColor(i, tira.Color(255, 170, 40));
  } else if (millis() - ultimo > 200) {
    ultimo = millis();
    paso++;
    for (int i = 0; i < NUM_LEDS; i++) {
      tira.setPixelColor(i, tira.ColorHSV((paso * 3000) + i * 8000, 255, 160));
    }
  }
  tira.show();
}`;

const BYTE: Record<TreeState, string> = { off: "0", luces: "1", fiesta: "2" };

type Props = {
  tree: TreeState;
  /** Se avisa cada vez que se manda (o se simula) un comando. */
  onSent: (cmd: TreeState, simulated: boolean) => void;
  onConnectedChange: (connected: boolean, simulated: boolean) => void;
};

export default function SerialPanel({ tree, onSent, onConnectedChange }: Props) {
  const t = useTranslations("agora.arbolito");
  const portRef = useRef<SerialPortLike | null>(null);
  const writerRef = useRef<WritableStreamDefaultWriter<Uint8Array> | null>(null);
  const lastSent = useRef<TreeState | null>(null);
  const [connected, setConnected] = useState(false);
  const [simulated, setSimulated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [log, setLog] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const supported = typeof navigator !== "undefined" && !!(navigator as unknown as SerialNav).serial;

  const connect = useCallback(async () => {
    setError(null);
    try {
      const port = await (navigator as unknown as SerialNav).serial!.requestPort();
      await port.open({ baudRate: 9600 });
      lastSent.current = null;
      portRef.current = port;
      writerRef.current = port.writable?.getWriter() ?? null;
      setConnected(true);
      setSimulated(false);
      onConnectedChange(true, false);
    } catch (e) {
      const name = (e as DOMException)?.name;
      setError(name === "NotFoundError" ? t("serialNoElegiste") : t("serialError"));
    }
  }, [onConnectedChange, t]);

  const simulate = useCallback(() => {
    lastSent.current = null;
    setConnected(true);
    setSimulated(true);
    onConnectedChange(true, true);
  }, [onConnectedChange]);

  const disconnect = useCallback(async () => {
    try {
      writerRef.current?.releaseLock();
      await portRef.current?.close();
    } catch {
      /* ya estaba cerrado */
    }
    writerRef.current = null;
    portRef.current = null;
    setConnected(false);
    onConnectedChange(false, false);
  }, [onConnectedChange]);

  // Cada vez que cambia el estado del árbol, se manda el comando al Arduino.
  useEffect(() => {
    if (!connected || lastSent.current === tree) return;
    lastSent.current = tree;
    const byte = BYTE[tree];
    if (!simulated && writerRef.current) {
      writerRef.current.write(new TextEncoder().encode(byte)).catch(() => setError(t("serialError")));
    }
    setLog((l) => [`${simulated ? "(simulado) " : ""}→ '${byte}'  ${tree === "off" ? "apagar" : tree === "luces" ? "luces" : "fiesta"}`, ...l].slice(0, 5));
    onSent(tree, simulated);
  }, [tree, connected, simulated, onSent, t]);

  useEffect(
    () => () => {
      try {
        writerRef.current?.releaseLock();
        void portRef.current?.close();
      } catch {
        /* nada */
      }
    },
    []
  );

  return (
    <div className="ar-panel ar-serial">
      <p className="ar-panel__titulo">{t("serialTitulo")}</p>
      <p className="ar-panel__texto">{t("serialAyuda")}</p>
      {!supported && <p className="ar-panel__texto ar-panel__texto--fuerte">{t("serialNoSoportado")}</p>}
      <div className="ar-examen">
        {!connected ? (
          <>
            <button type="button" className="ar-btn ar-btn--chico" disabled={!supported} onClick={() => void connect()}>
              {t("serialConectar")}
            </button>
            <button type="button" className="ar-btn ar-btn--chico ar-btn--claro" onClick={simulate}>
              {t("serialSimular")}
            </button>
          </>
        ) : (
          <button type="button" className="ar-btn ar-btn--chico ar-btn--claro" onClick={() => void disconnect()}>
            {simulated ? t("serialSalirSim") : t("serialDesconectar")}
          </button>
        )}
      </div>
      {error && <p className="ar-panel__texto ar-panel__texto--fuerte" role="alert">{error}</p>}
      {connected && <p className="ar-panel__texto">{simulated ? t("serialModoSim") : t("serialConectado")}</p>}
      {log.length > 0 && (
        <pre className="ar-serial__log" aria-label={t("serialLog")}>
          {log.join("\n")}
        </pre>
      )}
      <details className="ar-serial__codigo">
        <summary>{t("serialVerCodigo")}</summary>
        <pre>{ARDUINO_SKETCH}</pre>
        <button
          type="button"
          className="ar-btn ar-btn--chico ar-btn--claro"
          onClick={() => {
            void navigator.clipboard?.writeText(ARDUINO_SKETCH).then(() => {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1500);
            });
          }}
        >
          {copied ? t("copiado") : t("copiarCodigo")}
        </button>
      </details>
    </div>
  );
}
