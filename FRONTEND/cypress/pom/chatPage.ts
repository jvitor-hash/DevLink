export interface OfferFixture {
  money: number;
  deadline: string;
  notes: string;
}

export class ChatPage {
  sendMessage(message: string): void {
    cy.get("[data-testid='chat-message-input']").type(message);
    cy.get("[data-testid='chat-send-message']").click();
    cy.get("[data-testid='chat-message']").contains(message).should("be.visible");
  }

  sendOffer(offer: OfferFixture): void {
    cy.get("[data-testid='chat-open-offer']").click();
    cy.get("[data-testid='offer-money']").type(String(offer.money));
    cy.get("[data-testid='offer-deadline']").type(offer.deadline);
    cy.get("[data-testid='offer-notes']").type(offer.notes);
    cy.get("[data-testid='offer-submit']").click();
    cy.get("[data-testid='chat-message']", { timeout: 10000 }).contains(offer.notes).should("be.visible");
  }

  assertOfferPending(): void {
    cy.get("[data-testid='offer-status']").should("contain", "Pendente");
  }
}
