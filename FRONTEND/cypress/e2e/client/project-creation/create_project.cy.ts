import { ProjectCreationPage } from "../../../pom/projectCreationPage";

describe("Client / project creation", () => {
  it("creates a project through the questionnaire", () => {
    cy.fixture("client").then((data) => {
      cy.loginViaApi(data.user.email, data.user.password);

      const creationPage = new ProjectCreationPage();
      creationPage.visit();
      creationPage.fillAndPublish(data.project);
      creationPage.assertPublished();
    });
  });
});
