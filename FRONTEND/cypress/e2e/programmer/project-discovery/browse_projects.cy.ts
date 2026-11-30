import { ProjectsPage } from "../../../pom/projectsPage";
import { ProjectDetailsPage } from "../../../pom/projectDetailsPage";

const API_URL = Cypress.expose("API_URL") ?? "http://localhost:3333";

describe("Programmer / project discovery", () => {
  it("filters available projects and reads a project brief", () => {
    cy.fixture("client").then((clientData) => {
      cy.fixture("programmer").then((programmerData) => {
        cy.loginViaApi(clientData.user.email, clientData.user.password);
        cy.request({ method: "POST", url: `${API_URL}/api/auth/sign-up/programmer`, body: programmerData.user, failOnStatusCode: false });
        cy.request({ method: "POST", url: `${API_URL}/api/v1/projects`, body: clientData.project }).then((response) => {
          const projectsPage = new ProjectsPage();
          projectsPage.visit();
          projectsPage.filterByCategory(clientData.project.category);
          projectsPage.assertProjectListed(clientData.project.title);
          projectsPage.openProject(clientData.project.title);

          const detailsPage = new ProjectDetailsPage();
          detailsPage.assertProject(clientData.project);
          expect(response.body.id).to.be.a("string");
        });
      });
    });
  });
});
