import { ProjectDetailsPage } from "../../../pom/projectDetailsPage";
import { ChatPage } from "../../../pom/chatPage";

const API_URL = Cypress.expose("API_URL") ?? "http://localhost:3333";

describe("Programmer / project offer", () => {
  it("opens a client project and sends a formal offer", () => {
    cy.fixture("client").then((clientData) => {
      cy.fixture("programmer").then((programmerData) => {
        cy.request({ method: "POST", url: `${API_URL}/api/auth/sign-up/client`, body: clientData.user, failOnStatusCode: false });
        cy.request({ method: "POST", url: `${API_URL}/api/auth/sign-up/programmer`, body: programmerData.user, failOnStatusCode: false });
        cy.loginViaApi(clientData.user.email, clientData.user.password);
        cy.request({ method: "POST", url: `${API_URL}/api/v1/projects`, body: clientData.project }).then((projectResponse) => {
          cy.clearCookies();
          cy.loginViaApiAsProgrammer(programmerData.user.email, programmerData.user.password, programmerData.user.name);

          const detailsPage = new ProjectDetailsPage();
          detailsPage.visit(projectResponse.body.id);
          detailsPage.assertProject(clientData.project);
          detailsPage.openMessages();

          const chatPage = new ChatPage();
          chatPage.sendOffer(programmerData.offer);
          chatPage.assertOfferPending();
        });
      });
    });
  });
});
