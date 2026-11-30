export class ProjectsPage {
  visit(): void {
    cy.visit("/project");
    cy.get("[data-testid='projects-page-title']", { timeout: 15000 }).should("be.visible");
  }

  filterByCategory(category: string): void {
    cy.get("[data-testid='project-filter-category']").select(category);
    cy.get("[data-testid='project-filter-apply']").click();
  }

  openProject(title: string): void {
    cy.contains("[data-testid='project-title']", title, { timeout: 15000 }).click();
  }

  assertProjectListed(title: string): void {
    cy.contains("[data-testid='project-title']", title, { timeout: 15000 }).should("be.visible");
  }
}
