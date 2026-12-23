const file = document.getElementById("file"); // file updater
const audio = document.getElementById("audio"); // you play audio through this
const canvas = document.getElementById("canvas"); // the tag we draw our visualizer to
const ctx = canvas.getContext("2d"); // allows us to draw to the canvas
const demo = document.getElementById("demo");

file.onchange = () => { // makes the function run whenever you upload a file
    if(!file.files.length) return; // only run if a file was selected

    audio.src = URL.createObjectURL(file.files[0]); // turn your audio into usable data for your script
};

demo.onclick = () => {
    if (audio.paused) {
        if (!audio.src.endsWith("cool_song.wav")) {
            audio.src = "cool_song.wav";
        }
        audio.play();
        demo.textContent = "Pause Demo";
    } else {
        audio.pause();
        demo.textContent = "Play Demo";
    }
};

let audioCtx; // lets us interact with the browser's audio
let analyzer; // the audio analyzer!
let data; // frequency data

audio.onplay = () => { // upon playing the song
    if (!audioCtx) { // make sure everything is only initialized once
        audioCtx = new AudioContext(); // if the browser-audio connection doesn't exist, create it!

        const source = audioCtx.createMediaElementSource(audio); // audio source
        analyzer = audioCtx.createAnalyser();

        source.connect(analyzer); // connect analyzer to the audio
        analyzer.connect(audioCtx.destination); // send to your speakers

        analyzer.fftSize = 256; // scary fast fourier transform, the math that lets this happen
        analyzer.smoothingTimeConstant = 0.9;

        data = new Uint8Array(analyzer.frequencyBinCount); // array of frequencies!

        draw();
    }

    audioCtx.resume();
};

function draw() { // define a function called 'draw'
    analyzer.getByteFrequencyData(data);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = 150;
    const barWidth = 5;

    for (let i = 0; i < data.length; i++) {
        const angle = (i / data.length) * Math.PI * 2;
        const barHeight = (data[i] / 255) * 100;

        const x1 = centerX + Math.cos(angle) * (radius - barHeight / 2);
        const y1 = centerY + Math.sin(angle) * (radius - barHeight / 2);
        const x2 = centerX + Math.cos(angle) * (radius + barHeight / 2);
        const y2 = centerY + Math.sin(angle) * (radius + barHeight / 2);

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);

        ctx.shadowBlur = 10;
        ctx.shadowColor = ctx.strokeStyle;
        ctx.strokeStyle = `hsl(${data[i] / 255 * 360}, 80%, 60%)`;
        ctx.lineWidth = barWidth;
        ctx.stroke();
    }

    requestAnimationFrame(draw);
}