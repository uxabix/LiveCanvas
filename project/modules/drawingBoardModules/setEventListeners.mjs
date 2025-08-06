import { toolBtns, sizeSlider, textSizeElement, canvasSizeElement, colorBtns, colorPicker, historyBack, historyForward, fileInput, clearCanvas, saveImg, deleteProjectButton, changeWidthBtn, changeHeightBtn, canvas, startDraw, drawing, endDraw, dragOver, changeStep, canvasWidth, canvasHeight, layers, inMemCanvas, inMemCtx, ctx, setCtx, setCanvasBackground, setCanvasWidth, setCanvasHeight, currentPositionInHistory, wrapper, canvasHistory, setCurrentPositionInHistory, setLayers, createNewLayer, setSelectedTool, setFontSize, setBrushWidth, setChangeStep, setSelectedColor } from "./../projectPage.mjs";
import { putImage } from "./shapesFunctions.mjs";
import { deleteProject, getProjects } from "./../netFunctions.mjs";

export const setEventListeners = () => {
    toolBtns.forEach(btn => {
        btn.addEventListener("click", () => { // adding click event to all tool option
            // removing active class from the previous option and adding on current clicked option
            document.querySelector(".options .active").classList.remove("active");
            btn.classList.add("active");
            setSelectedTool(btn.id);
        });
    });

    sizeSlider.addEventListener("change", () => setBrushWidth(sizeSlider.value)); // passing slider value as brushSize
    textSizeElement.addEventListener("change", () => setFontSize(textSizeElement.value)); // passing slider value as fontSize
    canvasSizeElement.addEventListener("change", () => setChangeStep(parseInt(canvasSizeElement.value))); // passing slider value as step for changing canvas size

    colorBtns.forEach(btn => {
        btn.addEventListener("click", () => { // adding click event to all color button
            // removing selected class from the previous option and adding on current clicked option
            document.querySelector(".options .selected").classList.remove("selected");
            btn.classList.add("selected");
            // passing selected btn background color as selectedColor value
            setSelectedColor(window.getComputedStyle(btn).getPropertyValue("background-color"));
        });
    });

    colorPicker.addEventListener("change", () => {
        // passing picked color value from color picker to last color btn background
        colorPicker.parentElement.style.background = colorPicker.value;
        colorPicker.parentElement.click();
    });

    clearCanvas.addEventListener("click", () => {
        var result = confirm("This action will cause lost of all canvas data. You want to continue?");
        if (!result) {
            return;
        }
        layers.forEach(currentLayer => {
            setCtx(currentLayer.getContext("2d"));
            ctx.clearRect(0, 0, canvasWidth, canvasHeight);
        })
        setCanvasBackground();
        endDraw();
    });

    changeWidthBtn.addEventListener("click", () => {
        if (changeStep < 0) {
            var result = confirm("This action may cause lost of some of your data you want to continue?");
            if (!result) {
                return;
            }
        }
        if (canvasWidth + changeStep <= 100) {
            return
        }
        layers.forEach(currentLayer => {
            inMemCanvas.width = canvasWidth;
            inMemCanvas.height = canvasHeight;
            inMemCtx.drawImage(currentLayer, 0, 0);

            currentLayer.setAttribute("width", canvasWidth + changeStep + "px");
            setCtx(currentLayer.getContext("2d"));
            ctx.drawImage(inMemCanvas, 0, 0);
        })

        setCanvasBackground();
        setCanvasWidth(canvasWidth + changeStep);
        endDraw();
    });

    changeHeightBtn.addEventListener("click", () => {
        if (changeStep < 0) {
            var result = confirm("This action may cause lost of some of your data you want to continue?");
            if (!result) {
                return;
            }
        }
        if (canvasHeight + changeStep <= 100) {
            return
        }

        layers.forEach(currentLayer => {
            inMemCanvas.width = canvasWidth;
            inMemCanvas.height = canvasHeight;
            inMemCtx.drawImage(currentLayer, 0, 0);

            currentLayer.setAttribute("height", canvasHeight + changeStep + "px");
            setCtx(currentLayer.getContext("2d"));
            ctx.drawImage(inMemCanvas, 0, 0);
        })

        setCanvasBackground();
        setCanvasHeight(canvasHeight + changeStep);
        endDraw();
    });

    // historyBack.addEventListener("click", () => {
    //     if (currentPositionInHistory >= 1) {
    //         wrapper.querySelectorAll("*").forEach(child => child.remove());
    //         canvasHistory[setCurrentPositionInHistory(currentPositionInHistory - 1)].forEach(element => wrapper.append(element));
    //         setLayers(canvasHistory[currentPositionInHistory]);

    //         endDraw();
    //     }
    // });

    // historyForward.addEventListener("click", () => {
    //     if (currentPositionInHistory < canvasHistory.length - 1) {
    //         wrapper.querySelectorAll("*").forEach(child => child.remove());
    //         canvasHistory[setCurrentPositionInHistory(currentPositionInHistory + 1)].forEach(element => wrapper.append(element));
    //         setLayers(canvasHistory[currentPositionInHistory]);

    //         endDraw();
    //     }
    // });

    saveImg.addEventListener("click", () => {
        const link = document.createElement("a");
        link.download = `${Date.now()}.jpg`; // passing current date as link download value
        inMemCanvas.width = canvasWidth;
        inMemCanvas.height = canvasHeight;

        layers.forEach(element => {
            inMemCtx.drawImage(element, 0, 0);
        })
        link.href = inMemCanvas.toDataURL(); // passing canvasData as link href value
        link.click(); // clicking link to download image
    });

    deleteProjectButton.addEventListener("click", (e) => {
        getProjects("id=" + document.getElementById("id").innerText)
            .then(project => {
                var r = prompt("To continue - type project password. It will not be possible to restore your data!");
                if (project[0].password == r) {
                    deleteProject(project[0].id);
                } else {
                    alert("Incorrect password!");
                }
            }
            );
    });

    fileInput.addEventListener('change', () => {
        const reader = new FileReader();
        reader.readAsDataURL(fileInput.files[0]);
        console.log(fileInput.files)
        reader.onload = () => {
            const image = new Image();
            image.src = reader.result;
            image.onload = () => {
                createNewLayer();
                ctx.drawImage(image, 0, 0);
                // Calling end draw to save image in history
                endDraw();
            }
        }
    });

    canvas.addEventListener("mousedown", startDraw);
    canvas.addEventListener("mousemove", drawing);
    canvas.addEventListener("mouseup", endDraw);

    canvas.ondragover = dragOver;
    canvas.addEventListener('drop', putImage);
}