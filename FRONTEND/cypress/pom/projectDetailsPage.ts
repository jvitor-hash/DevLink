export class ProjectDetailsPage {
  visit(projectId: string): void {
    cy.visit(`/project/open/${projectId}`);
    cy.get("[data-testid='project-details-title']", { timeout: 15000 }).should("be.visible");
  }

  assertProject(project: { title: string; description: string }): void {
    cy.get("[data-testid='project-details-title']").should("have.text", project.title);
    cy.get("[data-testid='project-details-description']").should("contain", project.description);
  }

  openMessages(): void {
    cy.get("[data-testid='project-message-button']").click();
    cy.get("[data-testid='chat-modal']", { timeout: 10000 }).should("be.visible");
  }
}
