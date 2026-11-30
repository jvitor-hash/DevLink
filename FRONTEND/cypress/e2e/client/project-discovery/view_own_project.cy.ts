import { ProjectsPage } from "../../../pom/projectsPage";
import { ProjectDetailsPage } from "../../../pom/projectDetailsPage";

const API_URL = Cypress.expose("API_URL") ?? "http://localhost:3333";

describe("Client / project discovery", () => {
  it("finds a project by category and opens its details", () => {
    cy.fixture("client").then((data) => {
      cy.loginViaApi(data.user.email, data.user.password);
      cy.request({
        method: "POST",
        url: `${API_URL}/api/v1/projects`,
        body: data.project,
      }).then((response) => {
        const projectsPage = new ProjectsPage();
        projectsPage.visit();
        projectsPage.filterByCategory(data.project.category);
        projectsPage.assertProjectListed(data.project.title);
        projectsPage.openProject(data.project.title);

        const detailsPage = new ProjectDetailsPage();
        detailsPage.assertProject(data.project);
        expect(response.body.id).to.be.a("string");
      });
    });
  });
});
