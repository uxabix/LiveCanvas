import { ctx, inMemCtx, prevMouseX, prevMouseY, lastMouseX, lastMouseY, selectedTool, selectedColor, fillColor, layers, inMemCanvas, canvasWidth, canvasHeight, currentLayer, wasFound, setCtx, setWasFound, createNewLayer, fontSize, endDraw, isFlippedHorizontally, setIsFlippedHorizontally, brushWidth, setInMemCtx } from "./../projectPage.mjs";

export const drawRect = (e) => {
    // if fillColor isn't checked draw a rect with border else draw rect with background
    if (!fillColor.checked) {
        // creating circle according to the mouse pointer
        return ctx.strokeRect(e.offsetX, e.offsetY, prevMouseX - e.offsetX, prevMouseY - e.offsetY);
    }
    ctx.fillRect(e.offsetX, e.offsetY, prevMouseX - e.offsetX, prevMouseY - e.offsetY);

}

export const drawCircle = (e) => {
    ctx.beginPath();
    // getting radius for circle according to the mouse pointer
    let radius = Math.sqrt(Math.pow((prevMouseX - e.offsetX), 2) + Math.pow((prevMouseY - e.offsetY), 2));
    ctx.arc(prevMouseX, prevMouseY, radius, 0, 2 * Math.PI); // creating circle according to the mouse pointer
    fillColor.checked ? ctx.fill() : ctx.stroke(); // if fillColor is checked fill circle else draw border circle
}

export const drawEllipse = (e) => {
    ctx.beginPath();
    ctx.ellipse(prevMouseX, prevMouseY, Math.abs(e.offsetX - prevMouseX), Math.abs(e.offsetY - prevMouseY), 0, Math.PI, -Math.PI); // creating circle according to the mouse pointer
    fillColor.checked ? ctx.fill() : ctx.stroke(); // if fillColor is checked fill circle else draw border circle
}

export const drawTriangle = (e) => {
    if ((e.offsetX - prevMouseX > 0 && lastMouseX - prevMouseX <= 0) ||
        ((e.offsetX - prevMouseX < 0 && lastMouseX - prevMouseX >= 0))) {
        setIsFlippedHorizontally(true);
    }
    if ((e.offsetY - prevMouseY > 0 && lastMouseY - prevMouseY <= 0) ||
        ((e.offsetY - prevMouseY < 0 && lastMouseY - prevMouseY >= 0))) {
        setIsFlippedHorizontally(false);
    }
    if (isFlippedHorizontally) {
        ctx.beginPath();
        ctx.moveTo(prevMouseX, prevMouseY);
        ctx.lineTo(e.offsetX, e.offsetY);
        ctx.lineTo(e.offsetX, prevMouseY * 2 - e.offsetY);
        ctx.closePath();
        fillColor.checked ? ctx.fill() : ctx.stroke();

        return;
    }

    ctx.beginPath();
    ctx.moveTo(prevMouseX, prevMouseY); // moving triangle to the mouse pointer
    ctx.lineTo(e.offsetX, e.offsetY); // creating first line according to the mouse pointer
    ctx.lineTo(prevMouseX * 2 - e.offsetX, e.offsetY); // creating bottom line of triangle
    ctx.closePath(); // closing path of a triangle so the third line draw automatically
    fillColor.checked ? ctx.fill() : ctx.stroke(); // if fillColor is checked fill triangle else draw border
}

export const drawRhombus = (e) => {
    ctx.beginPath();
    ctx.moveTo(prevMouseX, prevMouseY); // moving triangle to the mouse pointer
    ctx.lineTo(e.offsetX, e.offsetY); // creating first line according to the mouse pointer
    ctx.lineTo(prevMouseX, 2 * e.offsetY - prevMouseY); // creating line to ottom
    ctx.lineTo(prevMouseX * 2 - e.offsetX, e.offsetY);
    ctx.closePath(); // closing path of a triangle so the third line draw automatically
    fillColor.checked ? ctx.fill() : ctx.stroke(); // if fillColor is checked fill triangle else draw border
}

export const drawLine = (e) => {
    ctx.beginPath(); // creating new path to draw
    ctx.lineWidth = brushWidth; // passing brushSize as line width
    ctx.strokeStyle = selectedColor; // passing selectedColor as stroke style
    ctx.moveTo(prevMouseX, prevMouseY)
    ctx.lineTo(Math.abs(prevMouseX - e.offsetX) < 10 ? prevMouseX : e.offsetX, Math.abs(prevMouseY - e.offsetY) < 10 ? prevMouseY : e.offsetY); // creating line according to the mouse pointer
    ctx.stroke(); // drawing/filling line with color
}

export const drawArrow = (e) => {
    var headlen = 10; // length of head in pixels
    var dx = e.offsetX - prevMouseX;
    var dy = e.offsetY - prevMouseY;
    var angle = Math.atan2(dy, dx);

    ctx.beginPath();
    ctx.moveTo(e.offsetX, e.offsetY);
    ctx.lineTo(e.offsetX - headlen * Math.cos(angle - Math.PI / 6), e.offsetY - headlen * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(e.offsetX - headlen * Math.cos(angle + Math.PI / 6), e.offsetY - headlen * Math.sin(angle + Math.PI / 6));
    ctx.lineTo(e.offsetX, e.offsetY);
    ctx.closePath()
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(e.offsetX - (headlen - 10) * Math.cos(angle + Math.PI), e.offsetY - (headlen - 10) * Math.sin(angle + Math.PI));
    ctx.lineTo(prevMouseX, prevMouseY);
    ctx.stroke()
}

export const brush = (e) => {
    // if selected tool is eraser then set strokeStyle to white 
    // to paint white color on to the existing canvas content else set the stroke color to selected color
    ctx.strokeStyle = selectedTool === "eraser" ? "#fff" : selectedColor;
    ctx.lineTo(e.offsetX, e.offsetY); // creating line according to the mouse pointer
    ctx.stroke(); // drawing/filling line with color
}

export const move = (e) => {
    setInMemCtx(inMemCanvas.getContext("2d"));
    inMemCanvas.setAttribute("width", canvasWidth + "px");
    inMemCanvas.setAttribute("height", canvasHeight + "px");
    inMemCtx.drawImage(currentLayer, 0, 0);
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    ctx.drawImage(inMemCanvas, e.offsetX - prevMouseX, e.offsetY - prevMouseY);
}

export const resize = (e) => {
    setInMemCtx(inMemCanvas.getContext("2d"));
    inMemCanvas.setAttribute("width", canvasWidth + (e.offsetX - prevMouseX) * 10 + "px");
    inMemCanvas.setAttribute("height", canvasHeight + (e.offsetY - prevMouseY) * 10 + "px");
    inMemCtx.drawImage(currentLayer, 0, 0, canvasWidth + (e.offsetX - prevMouseX) * 10, canvasHeight + (e.offsetY - prevMouseY) * 10);
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    ctx.drawImage(inMemCanvas, -canvasWidth / 10 * (1 - (e.offsetX - prevMouseX) * 10 / canvasWidth), -canvasHeight / 10 * (1 - (e.offsetY - prevMouseY) * 10 / canvasHeight));
}

export const rotate = (e) => {
    setInMemCtx(inMemCanvas.getContext("2d"));
    inMemCanvas.setAttribute("width", canvasWidth + "px");
    inMemCanvas.setAttribute("height", canvasHeight + "px");
    inMemCtx.drawImage(currentLayer, 0, 0);

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    ctx.translate(prevMouseX, prevMouseY);

    ctx.rotate(Math.atan2(e.offsetY - prevMouseY, e.offsetX - prevMouseX));
    ctx.translate(-prevMouseX, -prevMouseY);

    ctx.drawImage(inMemCanvas, 0, 0);

    ctx.translate(prevMouseX, prevMouseY);
    ctx.rotate(2 * Math.PI - Math.atan2(e.offsetY - prevMouseY, e.offsetX - prevMouseX));
    ctx.translate(-prevMouseX, -prevMouseY);
}

export const deleteObject = (e) => {
    for (var i = layers.length - 1; i > 0; i--) {
        setCtx(layers[i].getContext("2d"));
        if (!ctx.getImageData(e.offsetX, e.offsetY, 1, 1).data.every((item) => { return item == 0 })) {
            layers[i].remove();
            layers.splice(i, 1);
            setWasFound(true);
            break;
        }
    }

    endDraw();
}

export const addText = (e) => {
    var input = prompt("Enter text to place: ")
    if (!input) {
        return
    }

    createNewLayer()
    ctx.font = fontSize + "px Arial";
    ctx.fillText(input, e.offsetX, e.offsetY);

    endDraw();
}

export const putImage = (e) => {
    e.preventDefault();
    const reader = new FileReader();
    reader.readAsDataURL(e.dataTransfer.files[0]);
    reader.onload = () => {
        const image = new Image();
        image.src = reader.result;
        image.onload = () => {
            createNewLayer();
            ctx.drawImage(image, e.offsetX, e.offsetY);
            // Calling end draw to save image in history
            endDraw();
        }
    }
}
