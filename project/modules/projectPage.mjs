import { drawRect, drawCircle, drawEllipse, drawTriangle, drawRhombus, drawLine, drawArrow, brush, move, resize, rotate, deleteObject, addText, putImage } from "./drawingBoardModules/shapesFunctions.mjs"
import { setEventListeners } from "./drawingBoardModules/setEventListeners.mjs";
import { getProjects, updateProject } from "./netFunctions.mjs";

export let canvas, inMemCanvas;

export let toolBtns;
export let sizeSlider;
export let textSizeElement;
export let canvasSizeElement;
export let colorBtns;
export let colorPicker;

export let historyBack, historyForward;
export let fileInput;
export let clearCanvas;
export let saveImg;
export let deleteProjectButton;
export let changeWidthBtn, changeHeightBtn;

export let ctx, inMemCtx;
export let prevMouseX, prevMouseY, lastMouseX, lastMouseY;
export let currentLayer, newLayer;
export let isDrawing, wasFound, isFlippedHorizontally = false;
export let selectedTool;
export let brushWidth;
export let fontSize;
export let fillColor;
export let selectedColor;
export let wrapper;
export let canvasWidth, canvasHeight, changeStep;
export let layers, lastLayerNumber, canvasHistory, currentPositionInHistory;

export const setCtx = (context) => ctx = context;
export const setInMemCtx = (context) => inMemCtx = context;
export const setWasFound = (statement) => wasFound = statement;
export const setCanvasWidth = (width) => canvasWidth = width;
export const setCanvasHeight = (height) => canvasHeight = height;
export const setCurrentPositionInHistory = (position) => { currentPositionInHistory = position; return currentPositionInHistory };
export const setLayers = (newLayers) => layers = newLayers;
export const setSelectedTool = (tool) => selectedTool = tool;
export const setBrushWidth = (width) => brushWidth = width;
export const setFontSize = (size) => fontSize = size;
export const setChangeStep = (step) => changeStep = step;
export const setSelectedColor = (color) => selectedColor = color;
export const setIsFlippedHorizontally = (statement) => isFlippedHorizontally = statement;

let newArr, newElement, element, dbLayers;
let snapshot, images, asyncIndex, canvasesList;
let dataToSendOnServer;
let layersServerForm, count;

const getDomElements = () => {
    canvas = document.querySelector("canvas");
    inMemCanvas = document.createElement('canvas');

    toolBtns = document.querySelectorAll(".tool");
    fillColor = document.querySelector("#fill-color");
    sizeSlider = document.querySelector("#size-slider");
    textSizeElement = document.querySelector("#text-size");
    canvasSizeElement = document.querySelector("#canvas-size");
    colorBtns = document.querySelectorAll(".colors .option");
    colorPicker = document.querySelector("#color-picker");

    historyBack = document.querySelector("#history-back");
    historyForward = document.querySelector("#history-forward");
    fileInput = document.querySelector("#file-input");
    clearCanvas = document.querySelector(".clear-canvas");
    saveImg = document.querySelector(".save-img");
    deleteProjectButton = document.querySelector(".delete-project");
    changeWidthBtn = document.querySelector(".change-width");
    changeHeightBtn = document.querySelector(".change-height");
}

const setVariables = () => {
    ctx = canvas.getContext("2d");
    inMemCtx = inMemCanvas.getContext('2d');
    prevMouseX, prevMouseY, currentLayer, snapshot, isDrawing, wasFound, isFlippedHorizontally = false;
    selectedTool = "brush";
    brushWidth = 5;
    fontSize = 20;
    selectedColor = "#000";
    wrapper = canvas.parentNode;
    canvasWidth = 1280;
    canvasHeight = 720;
    changeStep = 100;
    layers = [canvas];
    lastLayerNumber = 0;
    canvasHistory = [[canvas]];
    currentPositionInHistory = 0;
}

export const createNewLayer = () => {
    newLayer = document.createElement("canvas")
    newLayer.style.zIndex = ++lastLayerNumber
    newLayer.setAttribute("width", canvasWidth + "px")
    newLayer.setAttribute("height", canvasHeight + "px")
    newLayer.setAttribute("creating-time", Date.now())

    newLayer.addEventListener("mousedown", startDraw);
    newLayer.addEventListener("mousemove", drawing);
    newLayer.addEventListener("mouseup", endDraw);

    newLayer.ondragover = dragOver;
    newLayer.addEventListener('drop', putImage);

    wrapper.append(newLayer)
    ctx = newLayer.getContext("2d", { willReadFrequently: true })
    layers.push(newLayer)
}

export const setCanvasBackground = () => {
    // setting whole canvas background to white, so the downloaded img background will be white
    ctx = layers[0].getContext("2d")

    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    ctx.fillStyle = selectedColor; // setting fillstyle back to the selectedColor, it'll be the brush color
}

export const dragOver = (e) => {
    e.preventDefault();
    return false;

}

let staticActions = {
    "delete": deleteObject,
    "text": addText,
}

let dynamicActions = {
    "rectangle": drawRect,
    "circle": drawCircle,
    "ellipse": drawEllipse,
    "triangle": drawTriangle,
    "rhombus": drawRhombus,
    "line": drawLine,
    "arrow": drawArrow,
    "brush": brush,
    "eraser": brush,
    "move": move,
    "resize": resize,
    "rotate": rotate,
}

let actionsWithSelections = ["move", "resize", "rotate"]

export const startDraw = (e) => {
    isDrawing = true;
    wasFound = false;

    if (selectedTool in staticActions) {
        staticActions[selectedTool](e);
        return;
    }

    if (actionsWithSelections.includes(selectedTool)) {
        for (var i = layers.length - 1; i > 0; i--) {
            ctx = layers[i].getContext("2d");
            if (!ctx.getImageData(e.offsetX, e.offsetY, 1, 1).data.every((item) => { return item == 0 })) {
                currentLayer = layers[i];
                wasFound = true;
                break;
            }
        }

        if (!wasFound) {
            return;
        }
    } else {
        createNewLayer();
    }

    isFlippedHorizontally = false;
    prevMouseX = e.offsetX; // passing current mouseX position as prevMouseX value
    prevMouseY = e.offsetY; // passing current mouseY position as prevMouseY value
    lastMouseX = e.offsetX;
    lastMouseY = e.offsetY;

    ctx.beginPath(); // creating new path to draw
    ctx.lineWidth = brushWidth; // passing brushSize as line width
    ctx.strokeStyle = selectedColor; // passing selectedColor as stroke style
    ctx.fillStyle = selectedColor; // passing selectedColor as fill style
    // copying canvas data & passing as snapshot value.. this avoids dragging the image
    snapshot = ctx.getImageData(0, 0, canvasWidth, canvasHeight);
}

export const drawing = (e) => {
    if (!isDrawing) return; // if isDrawing is false return from here
    ctx.putImageData(snapshot, 0, 0); // adding copied canvas data on to this canvas

    if (!(selectedTool in dynamicActions)) {
        return
    }
    dynamicActions[selectedTool](e)

    lastMouseX = e.offsetX;
    lastMouseY = e.offsetY;

}
const sendCurrentStatementOnServer = () => {
    getProjects("id=" + document.getElementById("id").innerText)
        .then(project => {
            layersServerForm = [];
            layers.forEach(element => {
                layersServerForm.push([element.width, element.height, element.style.zIndex, element.getAttribute("creating-time"), element.toDataURL()]);
            });

            dataToSendOnServer = {
                id: project[0].id,
                name: project[0].name,
                description: project[0].description,
                password: project[0].password,
                layers: layersServerForm,
            };
            updateProject(dataToSendOnServer);
        });
}


export const endDraw = (e) => {
    isDrawing = false;
    if (ctx.getImageData(0, 0, canvasWidth, canvasHeight).data.every((item) => { return item == 0 })) {
        // Deleting last layer in case of no changes were made
        newLayer.remove()
        layers.pop()

        return;
    }

    if (!wasFound && (actionsWithSelections.includes(selectedTool) || selectedTool == "delete")) {
        return;
    }

    newArr = [...layers]
    for (var i = 0; i < newArr.length; i++) {
        newElement = document.createElement("canvas")
        newElement.style.zIndex = i
        newElement.setAttribute("width", canvasWidth + "px")
        newElement.setAttribute("height", canvasHeight + "px")
        newElement.setAttribute("creating-time", Date.now())
        newElement.addEventListener("mousedown", startDraw);
        newElement.addEventListener("mousemove", drawing);
        newElement.addEventListener("mouseup", endDraw);

        newElement.ondragover = dragOver;
        newElement.addEventListener('drop', putImage);

        ctx = newElement.getContext("2d")
        ctx.drawImage(layers[i], 0, 0);

        newArr[i] = newElement
    }
    canvasHistory.splice(++currentPositionInHistory, 0, newArr)
    if (currentPositionInHistory != canvasHistory.length - 1) {
        canvasHistory.splice(currentPositionInHistory + 1)
    }
    
    sendCurrentStatementOnServer();
}

const getLayersFromDB = () => {
    getProjects("id=" + document.getElementById("id").innerText)
        .then(project => {
            if (project[0].layers.length == 0) {
                return;
            }
            wrapper.innerHTML = "";

            layers = [];
            images = [];
            canvasesList = [];
            asyncIndex = 0;
            for (var i = 0; i < project[0].layers.length; i++) {
                element = project[0].layers[i];
                canvasesList.push(document.createElement("canvas"));
                canvasesList[i].style.zIndex = element[2];
                lastLayerNumber = parseInt(element[2]);
                canvasesList[i].width = element[0];
                canvasesList[i].height = element[1];
                canvasesList[i].setAttribute("creating-time", element[3]);

                canvasesList[i].addEventListener("mousedown", startDraw);
                canvasesList[i].addEventListener("mousemove", drawing);
                canvasesList[i].addEventListener("mouseup", endDraw);
                canvasesList[i].ondragover = dragOver;
                canvasesList[i].addEventListener('drop', putImage);

                wrapper.appendChild(canvasesList[i]);

                images.push(new Image());
                images[i].onload = () => {
                    canvasesList[asyncIndex].getContext("2d").drawImage(images[asyncIndex], 0, 0);
                    asyncIndex += 1;
                };
                images[i].src = element[4];
                layers.push(canvasesList[i]);
            }
            canvasWidth = element[0];
            canvasHeight = element[1];
            canvasHistory = [layers];
        }
        );
}

const mergeLayers = (a, b, predicate) => {
    const c = [...b]; // copy to avoid side effects
    // add all items from B to copy C if they're not already present
    element = c[c.length - 1];
    a.forEach((aItem) => {
        if (aItem.getAttribute("creating-time") > element.getAttribute("creating-time")) {
            c.push(aItem);
            return;
        }
    })

    return c;
}

const getLayersFromObject = (layersObj) => {
    dbLayers = [];
    images = [];
    canvasesList = [];
    asyncIndex = 0;
    for (var i = 0; i < layersObj.length; i++) {
        element = layersObj[i];
        canvasesList.push(document.createElement("canvas"));
        canvasesList[i].style.zIndex = element[2];
        lastLayerNumber = parseInt(element[2]);
        canvasesList[i].width = element[0];
        canvasesList[i].height = element[1];
        canvasesList[i].setAttribute("creating-time", element[3]);

        canvasesList[i].addEventListener("mousedown", startDraw);
        canvasesList[i].addEventListener("mousemove", drawing);
        canvasesList[i].addEventListener("mouseup", endDraw);
        canvasesList[i].ondragover = dragOver;
        canvasesList[i].addEventListener('drop', putImage);

        images.push(new Image());
        images[i].onload = () => {
            canvasesList[asyncIndex].getContext("2d").drawImage(images[asyncIndex], 0, 0);
            asyncIndex += 1;
        };
        images[i].src = element[4];
        dbLayers.push(canvasesList[i]);
    }

    canvasWidth = element[0];
    canvasHeight = element[1];

    return dbLayers;
}

const redrawCanvas = () => {
    wrapper.innerHTML = "";

    layers.forEach(currentLayer => {
        if (currentLayer.width == canvasWidth && currentLayer.height == canvasHeight) { return };
        inMemCanvas.width = canvasWidth;
        inMemCanvas.height = canvasHeight;
        inMemCtx.drawImage(currentLayer, 0, 0);

        currentLayer.setAttribute("width", canvasWidth + "px");
        currentLayer.setAttribute("height", canvasHeight + "px");
        ctx = currentLayer.getContext("2d");
        ctx.drawImage(inMemCanvas, 0, 0);
    })

    for (var i = 0; i < layers.length; i++) {
        wrapper.appendChild(layers[i]);
    }
}

const fun = () => {
    if (isDrawing) {
        return;
    }

    getProjects("id=" + document.getElementById("id").innerText).then(project => {
        if (project[0].layers.length == 0) { return }
        count = layers.length;
        layers = getLayersFromObject(project[0].layers);
        // if (count != layers.length){
        //     // console.log(count, layers.length)
            
        // }
        redrawCanvas();
    })
}

export const setWorkSpace = () => {
    getDomElements();
    getLayersFromDB();
    setVariables();
    setEventListeners();

    layers[0].setAttribute("width", canvasWidth);
    layers[0].setAttribute("height", canvasHeight);
    setCanvasBackground();


    setInterval(() => {
        fun();
    }, 500);
}