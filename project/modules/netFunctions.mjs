import { setWorkSpace } from "./projectPage.mjs";
import { checkPassword } from "./checkPasswordPage.mjs";
import { createProject } from "./createProjectPage.mjs";

const SERVER_URL = 'http://localhost:3000/projects'

export const addNewProject = async (data) => {
    try {
        var response = await fetch(SERVER_URL, {
            method: 'POST',
            body: JSON.stringify(data)
        });

        if (!response.ok) { throw new Error(response.statusText) }
    }
    catch (err) {
        console.error(err.message || err)
    }
}

export const updateProject = async (data) => {
    try {
        var response = await fetch(SERVER_URL + "/" + data.id, {
            method: 'PUT',
            body: JSON.stringify(data)
        });

        if (!response.ok) { throw new Error(response.statusText) }
    }
    catch (err) {
        console.error(err.message || err)
    }
}

export const deleteProject = async (id) => {
    try {
        var response = await fetch(SERVER_URL + "/" + id, {
            method: 'delete',
        });

        if (!response.ok) { throw new Error(response.statusText) }
        document.location.href="/";
    }
    catch (err) {
        console.error(err.message || err)
    }
}

export const getProjects = async (query, endpoint = SERVER_URL) => {
    // Main function to get all existing projects
    try {
        query ? (query = `?${query}`) : (query = '')

        var response = await fetch(`${endpoint}${query}`)

        if (!response.ok) throw new Error(response.statusText)

        var json = await response.json()

        return json
    } catch (err) {
        console.error(err.message || err)
    }
}


const pageToMainFunction = {
    "projectPage": setWorkSpace,
    "checkPasswordPage": checkPassword,
    "createProjectPage": createProject
}

export const changePageContent = (e, pageName) => {
    fetch("./../pages/" + pageName + '.html')
        .then(response => response.text())
        .then(html => {
            document.getElementById("replace-container").innerHTML = html;
            document.getElementById("new-page-style").href = "styles/" + pageName + ".css";
            if (pageName == "checkPasswordPage") {
                // Getting id container from event target
                document.getElementById("id").innerText = e.target.className != "project" ? e.target.parentElement.querySelector(".id").innerText : e.target.querySelector(".id").innerText;
            }

            // Calling function depending on page to draw
            pageToMainFunction[pageName]();
            if (pageName == "createProjectPage") {
                return;
            }

            getProjects("id=" + document.getElementById("id").innerText)
                .then(project => {
                    document.querySelector(".project-name").innerText = project[0].name;
                    document.querySelector(".project-description").innerText = project[0].description;
                }
                );
        });
}