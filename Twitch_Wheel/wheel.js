import { io } from "https://cdn.socket.io/4.4.1/socket.io.esm.min.js";
const socket = io('http://127.0.0.1:6969');
const savedSegments = await fetch('./savedsegments.json').then(res => res.json()).then(data => data.segments);

socket.on('connect', () => {
  console.log('Connected to server');
});

socket.on('disconnect', () => {
  console.log('Disconnected from server');
});

let theWheel;
let backupspins = 0;
let fieldData = {spins: 5, duration: 3, wheelSize: 900, innerRadius: 5, fontSize: 30, textDirection: 'normal', textAlignment: 'inner', textOrientation: 'curved', textMargin: 350};
const LoadDelay = 1.5;
const altColors = 
[
  '#FF4A80', '#FF7070', '#FA8E4B', '#FEE440',
  '#5FFF77', '#00F5D4', '#00BBF9', '#4371FB',
  '#9B5DE5', '#F670DD',
];
let wheelSpinning = false;
let audio = new Audio('./sounds/tick.mp3');

const addSegments = (segText) => {
  theWheel.addSegment(
    {
      'text': segText,
      'fillStyle': altColors[(theWheel.segments.length - 1) % altColors.length]
    }
  );
  theWheel.draw();
};

const createWheel = () => {
  const {duration, spins, wheelSize, innerRadius, fontSize, textDirection, textAlignment, textOrientation, textMargin} = fieldData;
  console.log('Creating wheel with segments:', savedSegments);
  theWheel = new Winwheel(
    {
      'outerRadius': wheelSize / 2,
      'innerRadius': innerRadius / 100 * (wheelSize / 2),
      'textFontSize': fontSize,
      'textDirection': textDirection,
      'textAlignment': textAlignment,
      'textOrientation': textOrientation,
      'textMargin': textMargin,
      'segments': savedSegments,
      'numSegments': savedSegments.length,
      'animation':
      {
          'type': 'spinToStop',
          'duration': duration,
          'spins': spins,
          'callbackFinished' : endSpin,
          'soundTrigger': 'segment',
          'callbackSound': playSound,
      }
    }
  );
};

function startSpin()
{
  theWheel.draw();
  // Ensure that spinning can't be clicked again while already running.
  if (wheelSpinning == false) {

      // Begin the spin animation by calling startAnimation on the wheel object.
      theWheel.startAnimation();

      // Set to true so that power can't be changed and spin button re-enabled during
      // the current animation. The user will have to reset before spinning again.
      wheelSpinning = true;
  }
}

function endSpin()
{
  let segment = theWheel.getIndicatedSegment();
  document.getElementById('result').innerHTML = segment.text;
  document.getElementById('result').style.visibility = 'visible';
  if (segment.text === 'Spin Again') {setTimeout(ResetWheel, 3000); setTimeout(startSpin, 4000);}
  else {setTimeout(ResetWheel, 3000);}
}

function onLoad() {
    const rootStyles = getComputedStyle(document.documentElement);
    const MainContainer = document.getElementById('container');
    document.getElementById('spin-button').addEventListener('click', startSpin);
    createWheel();
    //Set video/image position
    let updateCanvas = () => {
    let canvas = $("#canvas");
    /* ADVANCED OVERRIDE IF NEEDED TO CENTER VIDEO OR IMAGE */
    let videoOffsetX = 0,
        videoOffsetY = 0,
        imageOffsetX = 0,
        imageOffsetY = 0;
    //offset for jay's non centered video :)
    if (document.getElementById('wheelCenterVideo').src === './images/JayniusGamingTV_demo.webm') {
        videoOffsetX = 1 * fieldData.wheelSize / 900,
        videoOffsetY = 5 * fieldData.wheelSize / 900;
    };
    //check and position overlay video
    if (!document.getElementById('wheelCenterVideo').src) $("#video-center-piece").html('')
    else 
    {
        $("#video-center-piece video").css('left', `${(canvas.width() - $("#video-center-piece video").width())/2 + videoOffsetX}px`);
        $("#video-center-piece video").css('top', `${(canvas.height() - $("#video-center-piece video").height())/2 + videoOffsetY}px`);
    };
    //check and position overlay image
    if (!document.getElementById('wheelCenterImage').src) $("#image-center-piece").html('');
    else 
    {
        $("#image-center-piece img").css('left', `${(canvas.width() - $("#image-center-piece img").width())/2 + imageOffsetX}px`);
        $("#image-center-piece img").css('top', `${(canvas.height() - $("#image-center-piece img").height())/2 + imageOffsetY}px`);
    };
    $("#result").css('left', `${(canvas.width() - $("#result").width())/2 + imageOffsetX}px`);
    $("#result").css('top', `${(canvas.height() - $("#result").height())/2 + imageOffsetY}px`);

    MainContainer.style.opacity = 1;
    };
    setTimeout(() => updateCanvas(), LoadDelay * 1000); //delay load; fixes position error.
};

function ResetWheel() {
  document.getElementById('result').innerHTML = '';
  document.getElementById('result').style.visibility = 'hidden';
  theWheel.stopAnimation(false);
  theWheel.rotationAngle = 0;
  theWheel.draw();
  wheelSpinning = false;
  if (backupspins > 0) {
    backupspins--;
    startSpin();
  }
}

function playSound()
{
    // Stop and rewind the sound if it already happens to be playing.
    audio.pause();
    audio.currentTime = 0;

    // Play the sound.
    audio.play();
}

window.onload = onLoad;

socket.on('wheel_spin', () => {
  console.log('Received wheel_spin event from server');
  if (!wheelSpinning) startSpin();
  else backupspins++;
});

socket.on('add_segment', (segment) => {
  console.log('Received add_segment event from server with segment:', segment);
  addSegments(segment);
});
