export interface ProjectFixture {
  title: string;
  description: string;
  category: string;
  sub_category: string;
  problem: string;
  user_actions: string;
  northQuestion: string;
  hypothesis: string;
  audience: string;
  audiencePainPoints: string;
  notAudience: string;
  platforms: string[];
  primaryLanguage: string;
  minBudget: number;
  maxBudget: number;
  deadline: string;
}

export class ProjectCreationPage {
  private nextButton = "[data-testid='questionnaire-next']";
  private publishButton = "[data-testid='questionnaire-submit']";

  visit(): void {
    cy.visit("/questionaire");
    cy.get("[data-testid='questionnaire-problem']", { timeout: 15000 }).should("be.visible");
  }

  fillAndPublish(project: ProjectFixture): void {
    cy.get("[data-testid='questionnaire-category']").select(project.category);
    cy.get("[data-testid='questionnaire-subcategory']").select(project.sub_category);
    cy.get("[data-testid='questionnaire-problem']").type(project.problem);
    cy.get("[data-testid='questionnaire-actions']").type(project.user_actions);
    cy.get(this.nextButton).click();

    cy.get("[data-testid='questionnaire-title']").type(project.title);
    cy.get("[data-testid='questionnaire-description']").type(project.description);
    cy.get("[data-testid='questionnaire-north-question']").type(project.northQuestion);
    cy.get("[data-testid='questionnaire-hypothesis']").type(project.hypothesis);
    cy.get(this.nextButton).click();

    cy.get("[data-testid='questionnaire-audience']").select(project.audience);
    cy.get("[data-testid='questionnaire-audience-pain-points']").type(project.audiencePainPoints);
    cy.get("[data-testid='questionnaire-not-audience']").type(project.notAudience);
    cy.get(this.nextButton).click();

    project.platforms.forEach((platform) => {
      cy.get(`[data-testid='questionnaire-platform-${platform.toLowerCase()}']`).check({ force: true });
    });
    cy.get("[data-testid='questionnaire-language']").select(project.primaryLanguage);
    cy.get("[data-testid='questionnaire-min-budget']").clear().type(String(project.minBudget));
    cy.get("[data-testid='questionnaire-max-budget']").clear().type(String(project.maxBudget));
    cy.get("[data-testid='questionnaire-deadline']").type(project.deadline);
    cy.get(this.publishButton).click();
  }

  assertPublished(): void {
    cy.get("[data-testid='toast-success']", { timeout: 15000 })
      .should("be.visible")
      .and("contain", "Projeto publicado com sucesso");
  }
}
