import { OfferCard } from "./offer_card";

export function MessageBubble({ message, currentUserId, currentUserRole, onRespondOffer }) {
  const isMine = message.senderId === currentUserId;
  const isOffer = message.messageType === "OFFER";

  return (
    <div data-testid="chat-message" className={`flex flex-col mb-3 ${isMine ? "items-end" : "items-start"}`}>
      <div
        className={`max-w-[75%] p-3 text-sm 
          ${ isMine ? "bg-(--primary) text-white" : "bg-(--surface-2) text-(--text-primary) border border-(--border-subtle)"}
        `}
      >
        <p className="whitespace-pre-wrap break-words">{message.content}</p>

        {isOffer && (
          <OfferCard message={message} isMine={isMine} currentUserRole={currentUserRole} onRespond={onRespondOffer} />
        )}
      </div>

      {message.createdAt && (
        <span className="text-[10px] text-(--text-muted) mt-1 px-1">
          {new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </span>
      )}
    </div>
  );
}
