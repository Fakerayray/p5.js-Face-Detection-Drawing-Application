# p5.js Face Detection Drawing Application

This is a web-based creative coding project that uses your webcam to perform real-time face detection. It draws rectangles over any faces it detects in the video feed.

## Features ✨
* **Real-Time Face Detection**: Utilizes the `objectdetect.js` library to identify human faces.
* **Webcam Integration**: Captures live video from your computer's webcam.
* **Creative Visualization**: Uses the **p5.js** library to draw and animate rectangles over the detected faces.

## How to Run 🏃

1.  Open the `index.html` file in a modern web browser (like Chrome or Firefox).
2.  Allow the browser to access your webcam when prompted.
3.  The application will start, and you will see rectangles drawn around any detected faces.

## Dependencies 📦

This project relies on the following external JavaScript libraries:

* **p5.js**: A JavaScript library for creative coding.
    * `p5.min.js` (core)
    * `p5.dom.js` (DOM manipulation)
    * `p5.sound.min.js` (audio processing)
* **objectdetect.js**: A JavaScript library for computer vision and object detection.
    * `objectdetect.js` (core)
    * `objectdetect.frontalface.js` (frontal face detection model)