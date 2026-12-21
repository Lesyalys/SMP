// src/screens/AssistantScreen.tsx
/** Экран «Ассистент»: чат с подбором карт по жалобам/анамнезу. */
import AssistantChat from "./assistant/AssistantChat.tsx";
import AssistantComposer from "./assistant/AssistantComposer.tsx";
import { useAssistantChat } from "../hooks/useAssistantChat.ts";
import type { ConsultantResult } from "../types/db.ts";

type Props = {
  onBack: () => void;
  onOpenCard?: (result: ConsultantResult) => void;
};

export default function AssistantScreen({ onBack, onOpenCard }: Props) {
  const { messages, pending, send, reset } = useAssistantChat();

  return (
    <main className="assistant-screen">
      <header className="assistant-header">
        <div className="assistant-header__inner">
          <div className="call-card__topbar">
            <button
              aria-label="Назад"
              className="call-card__back"
              onClick={onBack}
              type="button"
            >
              ←
            </button>
            <div className="call-card__brand">
              <p className="call-card__brand-top">Medic</p>
              <p className="call-card__brand-bottom">Ассистент</p>
            </div>
            <span className="call-card__doc-icon">✦</span>
          </div>

          <h1 className="assistant-header__title">Подбор карты по описанию</h1>
          <p className="assistant-header__subtitle">
            Опишите жалобы, анамнез или наименование — ассистент найдёт
            подходящие карты СМП в базе
          </p>

          {messages.length > 0 && (
            <button
              className="assistant-header__reset"
              onClick={reset}
              type="button"
            >
              Новый диалог
            </button>
          )}
        </div>
      </header>

      <AssistantChat
        messages={messages}
        onOpenCard={onOpenCard}
        onPickExample={(text) => void send(text)}
        pending={pending}
      />
      <AssistantComposer onSend={send} pending={pending} />
    </main>
  );
}
