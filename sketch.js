//Commentary
// Image segmentation for each channel:
// We implemented image segmentation for each RGB channel separately. We utilized sliders to dynamically adjust the segmentation thresholds for red, green, and blue components. Pixels with intensities below the threshold were set to zero, effectively creating segmented images for each channel. Results for all 3 channels, the areas with higher colour intensity on either red, green or blue all preserve their high colour intensity while lower intensity are set to black. Hence the segmentation process effectively isolates their own coloured regions in the image.
//The segmentation for Colour Space 1(YCbCr) is set for the chroma-blue components, hence highlighting regions with significant blue intensity. Compared to the RGB, Colour Space 1 segmentation appears to be less noisy due to the separation of luminance and chrominace components.
//The segmentation for Colour Space 2(CMYK) image is transformed into CMYK components, the threshold set for this segmentation is for red components, Colour Space 2 segmentation appears to be more noisy due to the complex transformation from RGB to CMYK.
//Other colour spaces such as HSV may provide better separation of colour which can help achieve more accurate the reliable segmentation results.
//Challenges: The code logic for pixelating the detected face seemed correct, but it did not produce the desired results, which led to its inability to be implemented. It was able to work for static images but for live detected face it did not work.
//Extension:
// Allowing users to take a second snapshot and implementing lerp between the two snapshots while still enabling image segmentation for the lerped image. After users capture their second snapshot, lerp will be performed between the two images transitioning between the two every 5 seconds. The system will also retain the functionality to perform image segmentation on the lerped image. Challenges faced was implementing the algorithm to maintain the image segmentation by careful handling of the pixel values. This ensures smooth transitions without compromising segmentation accuracy. I have also created a rotation slider which was meant to allow user to rotate all the images at once in the direction that they want. However due to its complicated algorithm I am only able to rotate one of the image.

var captureimg;
var captureimg2;
var lerping = false;
var lerpingStartTime;
var lerpingDuration = 5000;
var lerpedImage;
var gbimg;
var capture;
var faceImg;
var detector;
var classifier = objectdetect.frontalface;

var space = 20;
var xaxis = 100;
var yaxis = 20;
var imagesizeX = 160;
var imagesizeY = 120;

var redSlider;
var greenSlider;
var blueSlider;
var CscSlider;
var rotationSlider;

var counter = 0;
var keystroke = 1;
var prevKeystroke = 0;
var faceexist = false;
var imageLoaded = false;

var snapshotButton;


function preload(){
    
}

function setup(){
    createCanvas(1000, 1000);
    
    capture = createCapture({
    video: {
        width: imagesizeX,
        height: imagesizeY
    },
        audio: false
    },  function() {
        console.log('Capture is ready.');
    });
    capture.elt.setAttribute('playsinline', '');
    capture.hide();
    
    pixelDensity(1);
    var scaleFactor = 1.2;
    detector = new objectdetect.detector(imagesizeX, imagesizeY, scaleFactor, classifier);
    faceImg = createImage(imagesizeX, imagesizeY);
    
    // Create a button to take a snapshot
    snapshotButton = createButton('Take Snapshot');
    snapshotButton.position(xaxis+imagesizeX*2+space*2, yaxis*5-10);
    snapshotButton.mousePressed(takeSnapshot);
    text("Instructions: Press Take Snapshot Button once to capture your image to begin image processing. You can press again to create one more image and to activate image lerping between the two images. ", xaxis, yaxis + imagesizeY * 5 + space * 5);
    text("Instructions: Press on your keyboard the number 1 for normal face detection, 2 for greyscale, 3 for blurred image, 4 for colour converted image and 5 for pixelate image!", xaxis, yaxis + imagesizeY * 5 + space * 6);
}

function draw() {
    if (!captureimg && !captureimg2) {
        // Display the first captured image
        image(capture, xaxis + imagesizeX * 2 + space * 2, yaxis, imagesizeX, imagesizeY);

        // Start lerping if not already in progress
        if (!lerping) {
            lerping = true;
            lerpingStartTime = millis();
        }
    } else {
        if (counter == 2) {
            snapshotButton.hide();
            // Calculate elapsed time since lerping started
            var elapsedTime = millis() - lerpingStartTime;

            // Calculate lerp amount based on elapsed time
            var lerpAmount = map(elapsedTime, 0, lerpingDuration, 0, 1);

            // If lerping is complete
            if (elapsedTime >= lerpingDuration) {
                // Swap captureimg and captureimg2
                var temp = captureimg;
                captureimg = captureimg2;
                captureimg2 = temp;

                // Reset lerping flag and start time
                lerpingStartTime = millis();
            }

            // Interpolate between captureimg and captureimg2 using lerpImage function
            lerpedImage = lerpImage(captureimg, captureimg2, lerpAmount);

            // Display the interpolated image
            image(lerpedImage, xaxis + imagesizeX * 3 + space * 3, yaxis, imagesizeX, imagesizeY);
            
            
        }
        if(counter >1){
            push(); // Save the current drawing state
            translate(xaxis + imagesizeX * 3 + space * 3 + imagesizeX / 2, yaxis + imagesizeY / 2); // Translate to the center of the lerped image
            rotate(rotationSlider.value()); // Rotate based on the slider value
            image(lerpedImage, -imagesizeX / 2, -imagesizeY / 2, imagesizeX, imagesizeY); // Draw the lerped image with rotation applied
            pop(); // Restore the previous drawing state
        }
        // Display the first captured image
        image(capture, xaxis + imagesizeX * 2 + space * 2, yaxis, imagesizeX, imagesizeY);

        // Call other functions
        rgbImgSeg();
        colourSpaceSeg();
        colourSpaceSeg2();
        faceDetection();
    }
}

function takeSnapshot(){
     if (counter == 0) {
         captureimg = capture.get();
         gbimg = capture.get();
         imageSetup();
    } else if (counter == 1) {
        captureimg2 = capture.get();
        rotationSlider = createSlider(0, TWO_PI, 0, 0.01); // Range from 0 to 2*PI (full rotation)
        rotationSlider.position(xaxis + imagesizeX * 3 + space * 3, yaxis);
        imageSetup();
        
    }
    counter++;
}

function imageSetup(){
    if(counter == 0){
        
        image(captureimg, xaxis, yaxis, imagesizeX, imagesizeY);
        text("Webcam Image", xaxis, yaxis);
        image(captureimg, xaxis, yaxis+imagesizeY*3+space*3, imagesizeX, imagesizeY);
        text("Webcam Image (Repeat)", xaxis, yaxis+imagesizeY*3+space*3);
        //creating sliders
        redSlider = createSlider(0,256,125);
        redSlider.parent("redSlider");

        greenSlider = createSlider(0,256,125);
        greenSlider.parent("greenSlider");

        blueSlider = createSlider(0,256,125);
        blueSlider.parent("blueSlider");

        CscSlider = createSlider(0,256,125);
        CscSlider.parent("CscSlider");

        Csc2Slider = createSlider(0,256,125);
        Csc2Slider.parent("Csc2Slider");

        captureimg.loadPixels();
        gbimg.loadPixels();
        greyscaleBrightness();
        rgbChannel();
        colourSpace();
    }
    
    
    
}
//Lerp both images and return the lerped image
function lerpImage(img1, img2, amount) {
    var result = createImage(img1.width, img1.height);

    img1.loadPixels();
    img2.loadPixels();
    result.loadPixels();

    for (var i = 0; i < img1.pixels.length; i++) {
        // Linearly interpolate pixel values between img1 and img2
        result.pixels[i] = lerp(img1.pixels[i], img2.pixels[i], amount);
    }

    result.updatePixels();
    return result;
}
//GrayScale and brightness 20%
function greyscaleBrightness(){
    for (var y = 0; y < gbimg.height; y++) {
        for (var x = 0; x < gbimg.width; x++) {
            var pixelIndex = (x + y * gbimg.width) * 4;
            var pixelRed = gbimg.pixels[pixelIndex + 0];
            var pixelGreen = gbimg.pixels[pixelIndex + 1];
            var pixelBlue = gbimg.pixels[pixelIndex + 2];
            var ave = (pixelRed + pixelGreen + pixelBlue) / 3;

            ave = ave * 1.2;
            ave = constrain(ave, 0, 255);

            gbimg.pixels[pixelIndex + 0] = ave;
            gbimg.pixels[pixelIndex + 1] = ave;
            gbimg.pixels[pixelIndex + 2] = ave;
        }
    }
    gbimg.updatePixels();
    image(gbimg, xaxis+imagesizeX+space, yaxis, imagesizeX, imagesizeY);
    text("GrayScale and brightness + 20%", xaxis+imagesizeX+space, yaxis);
    
}
//red, green, blue channel
function rgbChannel(){
    var redImage = createImage(captureimg.width, captureimg.height);
    redImage.loadPixels();
    
    var greenImage = createImage(captureimg.width, captureimg.height);
    greenImage.loadPixels();
    
    var blueImage = createImage(captureimg.width, captureimg.height);
    blueImage.loadPixels();
    
    for (var y = 0; y < captureimg.height; y++) {
        for (var x = 0; x < captureimg.width; x++) {
            var pixelIndex = (x + y * captureimg.width) * 4;
            var pixelRed = captureimg.pixels[pixelIndex + 0];
            var pixelGreen = captureimg.pixels[pixelIndex + 1];
            var pixelBlue = captureimg.pixels[pixelIndex + 2];
            
            redImage.pixels[pixelIndex+0] = pixelRed;
            redImage.pixels[pixelIndex+1] = 0;
            redImage.pixels[pixelIndex+2] = 0;
            redImage.pixels[pixelIndex+3] = 255;
            
            greenImage.pixels[pixelIndex+0] = 0;
            greenImage.pixels[pixelIndex+1] = pixelGreen;
            greenImage.pixels[pixelIndex+2] = 0;
            greenImage.pixels[pixelIndex+3] = 255;
            
            blueImage.pixels[pixelIndex+0] = 0;
            blueImage.pixels[pixelIndex+1] = 0;
            blueImage.pixels[pixelIndex+2] = pixelBlue;
            blueImage.pixels[pixelIndex+3] = 255;
        }
    }
    
    redImage.updatePixels();
    greenImage.updatePixels();
    blueImage.updatePixels();
    
    image(redImage, xaxis, yaxis+imagesizeY+space, imagesizeX, imagesizeY);
    text("Red Channel", xaxis, yaxis+imagesizeY+space);
    
    image(greenImage, xaxis+imagesizeX+space, yaxis+imagesizeY+space, imagesizeX, imagesizeY);
    text("Green Channel", xaxis+imagesizeX+space, yaxis+imagesizeY+space);
    
    image(blueImage, xaxis+imagesizeX*2+space*2, yaxis+imagesizeY+space, imagesizeX, imagesizeY);
    text("Blue Channel", xaxis+imagesizeX*2+space*2, yaxis+imagesizeY+space);
    text("Segmented Image", xaxis, yaxis+imagesizeY*2+space*2);
    text("Segmented Image", xaxis+imagesizeX+space, yaxis+imagesizeY*2+space*2);
    text("Segmented Image", xaxis+imagesizeX*2+space*2, yaxis+imagesizeY*2+space*2);
    text("Face detection, replaced faceimg", xaxis, yaxis+imagesizeY*4+space*4);
    text("Seg img from ColourSpace1", xaxis+imagesizeX+space, yaxis+imagesizeY*4+space*4);
    text("Seg img from ColourSpace2", xaxis+imagesizeX*2+space*2, yaxis+imagesizeY*4+space*4);
}
//Image segmentation for RBG channels with the use of sliders
function rgbImgSeg(){
    
    var redImageSeg = createImage(captureimg.width, captureimg.height);
    redImageSeg.loadPixels();

    var greenImageSeg = createImage(captureimg.width, captureimg.height);
    greenImageSeg.loadPixels();

    var blueImageSeg = createImage(captureimg.width, captureimg.height);
    blueImageSeg.loadPixels();
    
    for (var y = 0; y < captureimg.height; y++) {
        for (var x = 0; x < captureimg.width; x++) {
            var pixelIndex = (x + y * captureimg.width) * 4;
            var pixelRed = captureimg.pixels[pixelIndex + 0];
            var pixelGreen = captureimg.pixels[pixelIndex + 1];
            var pixelBlue = captureimg.pixels[pixelIndex + 2];
            
            if(redSlider.value()>pixelRed){
                pixelRed = 0;
            }
            redImageSeg.pixels[pixelIndex+0] = pixelRed;
            redImageSeg.pixels[pixelIndex+1] = 0;
            redImageSeg.pixels[pixelIndex+2] = 0;
            redImageSeg.pixels[pixelIndex+3] = 255;
            
            if(greenSlider.value()>pixelGreen){
                pixelGreen = 0;
            }
            greenImageSeg.pixels[pixelIndex+0] = 0;
            greenImageSeg.pixels[pixelIndex+1] = pixelGreen;
            greenImageSeg.pixels[pixelIndex+2] = 0;
            greenImageSeg.pixels[pixelIndex+3] = 255;
            
            if(blueSlider.value()>pixelBlue){
                pixelBlue = 0;
            }
            blueImageSeg.pixels[pixelIndex+0] = 0;
            blueImageSeg.pixels[pixelIndex+1] = 0;
            blueImageSeg.pixels[pixelIndex+2] = pixelBlue;
            blueImageSeg.pixels[pixelIndex+3] = 255;
        }
    }
    redImageSeg.updatePixels();
    greenImageSeg.updatePixels();
    blueImageSeg.updatePixels();
    
    image(redImageSeg, xaxis, yaxis+imagesizeY*2+space*2, imagesizeX, imagesizeY);
    
    
    image(greenImageSeg, xaxis+imagesizeX+space, yaxis+imagesizeY*2+space*2, imagesizeX, imagesizeY);
    
    image(blueImageSeg, xaxis+imagesizeX*2+space*2, yaxis+imagesizeY*2+space*2, imagesizeX, imagesizeY);
}
//Colour space algorithm Y1CbCr and CMY(K) (Cyan Magenta Yellow (Black))
function colourSpace() {
    var cs1Image = createImage(captureimg.width, captureimg.height);
    var cs2Image = createImage(captureimg.width, captureimg.height);

    cs1Image.loadPixels();
    cs2Image.loadPixels();

    for (var y = 0; y < captureimg.height; y++) {
        for (var x = 0; x < captureimg.width; x++) {
            var pixelIndex = (x + y * captureimg.width) * 4;
            var pixelRed = captureimg.pixels[pixelIndex + 0];
            var pixelGreen = captureimg.pixels[pixelIndex + 1];
            var pixelBlue = captureimg.pixels[pixelIndex + 2];
            var pixelAlpha = captureimg.pixels[pixelIndex + 3];

            var Y1 = 0.299 * (pixelRed / 255) + 0.587 * (pixelGreen / 255) + 0.114 * (pixelBlue / 255);
            var Cb = -0.169 * (pixelRed / 255) - 0.331 * (pixelGreen / 255) + 0.500 * (pixelBlue / 255);
            var Cr = 0.500 * (pixelRed / 255) - 0.419 * (pixelGreen / 255) - 0.081 * (pixelBlue / 255);

            cs1Image.pixels[pixelIndex + 0] = Y1 * 255;
            cs1Image.pixels[pixelIndex + 1] = (Cb + 0.5) * 255;
            cs1Image.pixels[pixelIndex + 2] = (Cr + 0.5) * 255;
            cs1Image.pixels[pixelIndex + 3] = pixelAlpha;

            var cyan = 1 - (pixelRed / 255);
            var magenta = 1 - (pixelGreen / 255);
            var yellow = 1 - (pixelBlue / 255);

            var black = Math.min(cyan, magenta, yellow);
            cyan = (cyan - black) / (1 - black);
            magenta = (magenta - black) / (1 - black);
            yellow = (yellow - black) / (1 - black);

            cs2Image.pixels[pixelIndex + 0] = cyan * 255;
            cs2Image.pixels[pixelIndex + 1] = magenta * 255;
            cs2Image.pixels[pixelIndex + 2] = yellow * 255;
            cs2Image.pixels[pixelIndex + 3] = black * 255;
        }
    }

    cs1Image.updatePixels();
    cs2Image.updatePixels();

    image(cs1Image, xaxis + imagesizeX + space, yaxis + imagesizeY * 3 + space * 3, imagesizeX, imagesizeY);
    text("Colour Space 1", xaxis + imagesizeX + space, yaxis + imagesizeY * 3 + space * 3);

    image(cs2Image, xaxis + imagesizeX * 2 + space * 2, yaxis + imagesizeY * 3 + space * 3, imagesizeX, imagesizeY);
    text("Colour Space 2", xaxis + imagesizeX * 2 + space * 2, yaxis + imagesizeY * 3 + space * 3);
}
//image segmentation for the colour space 1
function colourSpaceSeg(){
    var cs1ImageSeg = createImage(captureimg.width, captureimg.height);
    
    cs1ImageSeg.loadPixels();
    
    for (var y = 0; y < captureimg.height; y++) {
        for (var x = 0; x < captureimg.width; x++) {
            var pixelIndex = (x + y * captureimg.width) * 4;
            var pixelRed = captureimg.pixels[pixelIndex + 0];
            var pixelGreen = captureimg.pixels[pixelIndex + 1];
            var pixelBlue = captureimg.pixels[pixelIndex + 2];
            var pixelAlpha = captureimg.pixels[pixelIndex + 3];
            
            if(CscSlider.value()>pixelBlue){
                pixelBlue = 0;
            }
            var Y1 = 0.299 * (pixelRed / 255) + 0.587 * (pixelGreen / 255) + 0.114 * (pixelBlue / 255);
            var Cb = -0.169 * (pixelRed / 255) - 0.331 * (pixelGreen / 255) + 0.500 * (pixelBlue / 255);
            var Cr = 0.500 * (pixelRed / 255) - 0.419 * (pixelGreen / 255) - 0.081 * (pixelBlue / 255);
            
            
            cs1ImageSeg.pixels[pixelIndex + 0] = Y1 * 255;
            cs1ImageSeg.pixels[pixelIndex + 1] = (Cb + 0.5) * 255;
            cs1ImageSeg.pixels[pixelIndex + 2] = (Cr + 0.5) * 255;
            cs1ImageSeg.pixels[pixelIndex + 3] = pixelAlpha;

        }
    }

    cs1ImageSeg.updatePixels();
    image(cs1ImageSeg, xaxis+imagesizeX+space, yaxis+imagesizeY*4+space*4, imagesizeX, imagesizeY);
}
//image segmentation for the colour space 2
function colourSpaceSeg2(){
    var cs2ImageSeg = createImage(captureimg.width, captureimg.height);
    
    cs2ImageSeg.loadPixels();
    
    for (var y = 0; y < captureimg.height; y++) {
        for (var x = 0; x < captureimg.width; x++) {
            var pixelIndex = (x + y * captureimg.width) * 4;
            var pixelRed = captureimg.pixels[pixelIndex + 0];
            var pixelGreen = captureimg.pixels[pixelIndex + 1];
            var pixelBlue = captureimg.pixels[pixelIndex + 2];
            var pixelAlpha = captureimg.pixels[pixelIndex + 3];
            
            if(Csc2Slider.value()>pixelRed){
                pixelRed = 0;
            }
            var cyan = 1 - (pixelRed/255);
            var magenta = 1 - (pixelGreen/255);
            var yellow = 1 - (pixelBlue/255);

            // Convert CMY to CMYK
            var black = Math.min(cyan, magenta, yellow);
            cyan = (cyan - black) / (1 - black);
            magenta = (magenta - black) / (1 - black);
            yellow = (yellow - black) / (1 - black);

            // Update image pixels with converted CMYK values
            cs2ImageSeg.pixels[pixelIndex + 0] = cyan * 255; // Scale back to 0-255 range
            cs2ImageSeg.pixels[pixelIndex + 1] = magenta * 255;
            cs2ImageSeg.pixels[pixelIndex + 2] = yellow * 255;
            cs2ImageSeg.pixels[pixelIndex + 3] = black * 255;

        }
    }

    cs2ImageSeg.updatePixels();
    image(cs2ImageSeg, xaxis+imagesizeX*2+space*2, yaxis+imagesizeY*4+space*4, imagesizeX, imagesizeY);
}
//face detection
function faceDetection() {
    // Display the video frame
    if(keystroke == 2){
        greyScale();
    }
    
    image(capture, xaxis, yaxis + imagesizeY * 4 + space * 4, imagesizeX, imagesizeY);
    
    // Ensure faceImg is initialized before using copy()
    if (!faceImg) {
        faceImg = createImage(capture.width, capture.height);
    }
    
    // Copy the video frame to faceImg
    faceImg.copy(capture, 0, 0, capture.width, capture.height, 0, 0, capture.width, capture.height);
    faceImg.loadPixels();
    
    // Detect faces in the faceImg canvas
    faces = detector.detect(faceImg.canvas);
    
    // Draw rectangles around detected faces
    strokeWeight(2);
    stroke(255);
    noFill();
    
    for (var i = 0; i < faces.length; i++) {
        var face = faces[i];
        // Extract face coordinates and dimensions
        var x = face[0];
        var y = face[1];
        var w = face[2];
        var h = face[3];
        if (face[4] > 4) {
            rect(xaxis + x, yaxis + imagesizeY * 4 + space * 4 + y, w, h);
            
            switch (keystroke) {
                case 3:
                    blurFace(x, y, w, h);
                    break;
                case 4:
                    colourConverted(x, y, w, h);
                    break;
                case 5:
                    pixelateFace(x, y, w, h);
                    break;
                default:
                    break;
            }
        }
    }
    
    
    faceImg.updatePixels();
    prevKeystroke = keystroke;
}
function getGreyValue(x, y) {
    var pixel = faceImg.get(x, y);
    var greyValue = (pixel[0] + pixel[1] + pixel[2]) / 3;
    return greyValue;
}

function pixelateFace(x, y, w, h) {
    // Define block size
    var blockSize = 6;

    // Initialize outimage
    var outimage = createImage(w, h);
    
    // Loop through each block in the detected face region
    for (var i = y; i < y + h; i += blockSize) {
        for (var j = x; j < x + w; j += blockSize) {
            // Calculate the average pixel intensity for the current block
            var totalIntensity = 0;
            var numPixels = 0;

            // Loop through each pixel in the current block
            for (var k = 0; k < blockSize; k++) {
                for (var l = 0; l < blockSize; l++) {
                    var pixelX = j + l;
                    var pixelY = i + k;

                    // Ensure pixel coordinates are within bounds
                    if (pixelX < x + w && pixelY < y + h) {
                        totalIntensity += getGreyValue(pixelX, pixelY);
                        numPixels++;
                    }
                }
            }

            // Calculate the average intensity
            var averageIntensity = totalIntensity / numPixels;

            // Paint the entire block using the average pixel intensity
            for (var m = 0; m < blockSize; m++) {
                for (var n = 0; n < blockSize; n++) {
                    var pixelX = j + n;
                    var pixelY = i + m;

                    // Ensure pixel coordinates are within bounds
                    if (pixelX < x + w && pixelY < y + h) {
                        outimage.set(pixelX - x, pixelY - y, [averageIntensity, averageIntensity, averageIntensity, 255]);
                    }
                }
            }
        }
    }

    // Display the pixelated face
    image(outimage, x, y);
}

function colourConverted(startX, startY, dWidth, dHeight) {
    faceImg.loadPixels();
    
    for (let y = 0; y < faceImg.height; y++) {
        for (let x = 0; x < faceImg.width; x++) {
            // Check if the pixel is within the detected face region
            if (x >= startX && x < startX + dWidth && y >= startY && y < startY + dHeight) {
                var pixelIndex = (x + y * faceImg.width) * 4; // Calculate pixel index
            var pixelRed = faceImg.pixels[pixelIndex]; // Get red value
            var pixelGreen = faceImg.pixels[pixelIndex + 1]; // Get green value
            var pixelBlue = faceImg.pixels[pixelIndex + 2]; // Get blue value
            var pixelAlpha = faceImg.pixels[pixelIndex + 3]; // Get alpha value

            // Convert RGB to YCbCr
            var Y1 = 0.299 * (pixelRed / 255) + 0.587 * (pixelGreen / 255) + 0.114 * (pixelBlue / 255);
            var Cb = -0.169 * (pixelRed / 255) - 0.331 * (pixelGreen / 255) + 0.500 * (pixelBlue / 255);
            var Cr = 0.500 * (pixelRed / 255) - 0.419 * (pixelGreen / 255) - 0.081 * (pixelBlue / 255);

            // Update pixel values with YCbCr components
            faceImg.pixels[pixelIndex + 0] = Y1 * 255;
            faceImg.pixels[pixelIndex + 1] = (Cb + 0.5) * 255;
            faceImg.pixels[pixelIndex + 2] = (Cr + 0.5) * 255;
            faceImg.pixels[pixelIndex + 3] = pixelAlpha;
            }
        }
    }
    // Update pixel array to reflect changes
    faceImg.updatePixels();
    image(faceImg, xaxis, yaxis + imagesizeY * 4 + space * 4, imagesizeX, imagesizeY);
}

function blurFace(startX, startY, dWidth, dHeight) {
    let blurMatrix = getGaussianKernel(80, 2); // Example values, adjust as needed
    faceImg.loadPixels();

    // Iterate over each pixel of the face image
    for (let y = 0; y < faceImg.height; y++) {
        for (let x = 0; x < faceImg.width; x++) {
            // Check if the pixel is within the detected face region
            if (x >= startX && x < startX + dWidth && y >= startY && y < startY + dHeight) {
                let newColor = convolution(x, y, blurMatrix, faceImg);
                let index = (x + y * faceImg.width) * 4;

                // Update the face image with the new color
                faceImg.pixels[index + 0] = newColor[0];
                faceImg.pixels[index + 1] = newColor[1];
                faceImg.pixels[index + 2] = newColor[2];
                faceImg.pixels[index + 3] = faceImg.pixels[index + 3];
            }
        }
    }

    faceImg.updatePixels();
    image(faceImg, xaxis, yaxis + imagesizeY * 4 + space * 4, imagesizeX, imagesizeY);
}


function greyScale(){
    capture.loadPixels();
    for(var y = 0; y < capture.height; y++) {
        for(var x = 0; x < capture.width; x++) {
            var index = (x + y * capture.width) * 4;
            var r = capture.pixels[index + 0];
            var g = capture.pixels[index + 1];
            var b = capture.pixels[index + 2];
            var avg = (r + g + b) / 3;
            capture.pixels[index + 0] = avg;
            capture.pixels[index + 1] = avg;
            capture.pixels[index + 2] = avg;
        }
    }
    capture.updatePixels();
}



///////////////////////////////blurr//////////////////
function getGaussianKernel(size, sigma) {
  let kernel = [];
  let sum = 0;

  for (let i = 0; i < size; i++) {
    kernel[i] = [];
    for (let j = 0; j < size; j++) {
      let x = i - Math.floor(size / 2);
      let y = j - Math.floor(size / 2);
      kernel[i][j] = Math.exp(-(x * x + y * y) / (2 * sigma * sigma)) / (2 * Math.PI * sigma * sigma);
      sum += kernel[i][j];
    }
  }

  // Normalize the kernel
  for (let i = 0; i < size; i++) {
    for (let j = 0; j < size; j++) {
      kernel[i][j] /= sum;
    }
  }

  return kernel;
}

//for simple averaging or blurring operation.
function getSimpleBlurKernel(size){
    var m = [];
    for(var i=0;i<size;i++){
        var n = [];
        for(var j=0;j<size;j++){
            n.push(1/(size*size));
        }
        m.push(n);
    }
    return m;
}

function convolution(x, y, matrix, img) {
    var matrixSize = matrix.length;
    var totalRed = 0.0;
    var totalGreen = 0.0;
    var totalBlue = 0.0;
    var offset = floor(matrixSize / 2);

    // convolution matrix loop
    for (var i = 0; i < matrixSize; i++) {
        for (var j = 0; j < matrixSize; j++) {
            // Get pixel loc within convolution matrix
            var xloc = x + i - offset;
            var yloc = y + j - offset;
            var index = (xloc + img.width * yloc) * 4;
            // ensure we don't address a pixel that doesn't exist
            index = constrain(index, 0, img.pixels.length - 1);

            // multiply all values with the mask and sum up
            totalRed += img.pixels[index + 0] * matrix[i][j];
            totalGreen += img.pixels[index + 1] * matrix[i][j];
            totalBlue += img.pixels[index + 2] * matrix[i][j];
        }
    }
    // return the new color as an array
    return [totalRed, totalGreen, totalBlue];
}


function keyTyped(){
    if (key === '1'){
        keystroke = 1;
    }
    if (key === '2'){
        keystroke = 2;
    }
    if (key === '3'){
        keystroke = 3;
    }
    if (key === '4'){
        keystroke = 4;
    }
    if (key === '5'){
        keystroke = 5;
    }
   
    
}