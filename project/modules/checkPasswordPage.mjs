import { getProjects, changePageContent } from "./netFunctions.mjs";


export const checkPassword = () => {
    document.querySelector(".password-form").addEventListener('submit', (e) => {
        e.preventDefault();

        getProjects("id=" + document.getElementById("id").innerText)
            .then(project => {
                if (project[0].password != document.querySelector(".password-input").value) {
                    document.querySelector(".feedback").innerText = "Incorrect Password!";
                    return;
                }

                changePageContent(e, "projectPage");
            });
    });
}