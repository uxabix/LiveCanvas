import { getProjects, changePageContent } from "./modules/netFunctions.mjs";

const container = document.getElementById("projects-container");
let search = document.querySelector(".search");
let sortSelector = document.querySelector(".sort-selector");
let newProjectLink = document.querySelector(".new-project-link");

const addProjectToContainer = (project) => {
    var projectContainer = document.createElement("div");
    var projectName = document.createElement("h3");
    var projectDescription = document.createElement("p");
    var idContainer = document.createElement("div");

    projectContainer.className = "project";
    projectName.className = "project-name";
    projectDescription.className = "project-description";
    idContainer.className = "id";

    projectContainer.addEventListener("click", (e) => changePageContent(e, "checkPasswordPage"))
    projectName.innerText = project.name;
    projectDescription.innerText = project.description;
    idContainer.innerText = project.id;

    projectContainer.appendChild(projectName);
    projectContainer.appendChild(projectDescription);
    projectContainer.appendChild(idContainer)

    container.append(projectContainer);
}

const putProjects = (projects) => {
    {
        container.innerHTML = "";
        projects.forEach(project => addProjectToContainer(project));
    }
}

search.addEventListener("input", (e) => {
    getProjects().then(projects => putProjects(projects.filter(project => project.name.toLowerCase().startsWith(search.value.toLowerCase()))));
});

let sortOptions = {
    "newold": (projects) => {return projects.reverse()},
    "oldnew": (projects) => {return projects},
    "alphabetical": (projects) => {return projects.sort((a, b) => a.name.localeCompare(b.name))},
    "ralphabetical": (projects) => {return projects.sort((a, b) => a.name.localeCompare(b.name)).reverse()},
}

sortSelector.addEventListener("change", (e) => {
    getProjects().then(projects => putProjects(sortOptions[sortSelector.value](projects)));
})

newProjectLink.addEventListener("click", (e) => {
    changePageContent(e, "createProjectPage")
})

getProjects().then(projects => putProjects(projects));