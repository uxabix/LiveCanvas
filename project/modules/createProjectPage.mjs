import { getProjects, changePageContent, addNewProject } from "./netFunctions.mjs";


export const createProject = () => {
    document.querySelector(".create-project-form").addEventListener('submit', (e) => {
        e.preventDefault();
        if (document.querySelector(".repeat-password-input").value != document.querySelector(".password-input").value) {
            document.querySelector(".feedback").innerText = "Entered passwords are different";
            return;
        }
        if (document.querySelector(".project-name-input").value == ""){
            document.querySelector(".feedback").innerText = "Project name can't be blank!";
            return;
        }
        
        getProjects().then(projects => {
            for (var i = 0; i < projects.length; i++) {
                if (projects[i].name == document.querySelector(".project-name-input").value) {
                    document.querySelector(".feedback").innerText = "Project with that name already exist!";
                    console.log(element.name)
                    return;
                }
            }
            var newProjectData = {
                "id": String(parseInt(projects[projects.length - 1].id) + 1),
                "name": document.querySelector(".project-name-input").value,
                "description": document.querySelector(".project-description-input").value,
                "password": document.querySelector(".password-input").value,
                "layers": [],
            }

            document.getElementById("id").innerText = String(parseInt(projects[projects.length - 1].id) + 1);
            addNewProject(newProjectData);

            changePageContent(e, "projectPage");
        })
    });
}