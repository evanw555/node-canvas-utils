"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createWordChart = exports.createPieChart = exports.createLineGraph = exports.renderCalendar = exports.createBarGraph = void 0;
const canvas_1 = __importStar(require("canvas"));
const constants_1 = require("./constants");
const text_1 = require("./text");
const util_1 = require("./util");
/**
 * Generates a canvas containing a bar graph from the provided data entries in the order provided.
 * @param entries Data representing one row of the graph (with string name, number value, and optional icon)
 * @param options.showNames Whether to show name labels for each row (defaults to true)
 * @param options.showIcons Whether to show icons for each row (defaults to true)
 * @param options.title Title to render above the graph (defaults to none)
 * @param options.subtitle Subtitle to render below the title (defaults to none)
 * @param options.rowHeight Height of each bar, including padding (defaults to 40px)
 * @param options.width Width of the entire resulting graph (defaults to 480)
 * @param options.palette Palette to use when drawing the graph (defaults to default graph palette)
 * @param options.decimalPrecision Number of decimal places to show on row number values
 * @returns New canvas containing the rendered bar graph
 */
async function createBarGraph(entries, options) {
    const ROW_HEIGHT = options?.rowHeight ?? 40;
    const WIDTH = options?.width ?? 480;
    const SHOW_NAMES = options?.showNames ?? true;
    const SHOW_ICONS = options?.showIcons ?? true;
    const PALETTE = options?.palette ?? constants_1.DEFAULT_GRAPH_PALETTE;
    const DECIMAL_PRECISION = options?.decimalPrecision ?? 1;
    // Margin between elements and around the edge of the canvas
    const MARGIN = 8;
    // Padding within boxes
    const PADDING = 4;
    const TOTAL_ROWS = entries.length;
    const HEIGHT = TOTAL_ROWS * ROW_HEIGHT + (TOTAL_ROWS + 1) * MARGIN;
    const c = canvas_1.default.createCanvas(WIDTH, HEIGHT);
    const context = c.getContext('2d');
    // The font for all text in the graph itself is the same
    context.font = `${Math.floor(ROW_HEIGHT * 0.6)}px sans-serif`;
    // Determine the largest entry value
    const maxEntryValue = Math.max(...entries.map(e => e.value));
    // Draw each row
    let baseY = MARGIN;
    for (const entry of entries) {
        // TODO: Use image loader with cache
        let image = undefined;
        if (entry.icon) {
            if (typeof entry.icon === 'string') {
                try {
                    image = await canvas_1.default.loadImage(entry.icon);
                }
                catch (err) {
                    // TODO: Use broken image
                }
            }
            else {
                image = entry.icon;
            }
        }
        let baseX = MARGIN;
        // Write the name to the left of the icon
        if (SHOW_NAMES) {
            context.fillStyle = PALETTE.padding;
            context.fillRect(baseX, baseY, ROW_HEIGHT * 2, ROW_HEIGHT);
            context.fillStyle = PALETTE.text;
            context.fillText(entry.name, baseX + PADDING, baseY + 0.75 * ROW_HEIGHT, (ROW_HEIGHT - PADDING) * 2);
            baseX += ROW_HEIGHT * 2 + MARGIN;
        }
        // Draw the icon
        if (SHOW_ICONS) {
            context.fillStyle = PALETTE.padding;
            context.fillRect(baseX, baseY, ROW_HEIGHT, ROW_HEIGHT);
            // TODO: Once using image loader, image should always be defined
            if (image) {
                context.drawImage(image, baseX + PADDING, baseY + PADDING, ROW_HEIGHT - 2 * PADDING, ROW_HEIGHT - 2 * PADDING);
            }
            baseX += ROW_HEIGHT + MARGIN;
        }
        // Draw the bar
        const MAX_BAR_WIDTH = WIDTH - baseX - MARGIN;
        const barWidth = Math.floor(MAX_BAR_WIDTH * entry.value / maxEntryValue);
        context.fillStyle = PALETTE.padding;
        context.fillRect(baseX, baseY, barWidth, ROW_HEIGHT);
        if (barWidth > PADDING * 2) {
            // Use the color override if it exists, else use the palette highlight color
            context.fillStyle = entry.color ?? PALETTE.highlight;
            context.fillRect(baseX + PADDING, baseY + PADDING, barWidth - 2 * PADDING, ROW_HEIGHT - 2 * PADDING);
        }
        // If an arrow is specified, draw accordingly
        // TODO: This feature sucks and should be better
        if (entry.arrow) {
            context.fillStyle = entry.arrow === 'up' ? 'darkgreen' : 'darkred';
            context.fillText(entry.arrow === 'up' ? '⬆' : '⬇', baseX + 2 * PADDING, baseY + 0.75 * ROW_HEIGHT);
        }
        // Write the number value
        const valueText = parseFloat(entry.value.toFixed(DECIMAL_PRECISION)).toString();
        const valueTextWidth = context.measureText(valueText).width;
        context.fillStyle = PALETTE.text;
        if (valueTextWidth + 4 * PADDING < barWidth) {
            // If it's small enough, write it inside the bar
            context.fillText(valueText, baseX + barWidth - valueTextWidth - 2 * PADDING, baseY + 0.75 * ROW_HEIGHT);
        }
        else {
            // Else, write it outside the bar
            context.fillText(valueText, baseX + barWidth + MARGIN, baseY + 0.75 * ROW_HEIGHT);
        }
        // Advance vertical offset
        baseY += ROW_HEIGHT + MARGIN;
    }
    const canvases = [];
    // If it has a title, add it
    if (options?.title) {
        canvases.push((0, text_1.getTextLabel)(options?.title, { width: WIDTH, height: ROW_HEIGHT, align: 'center', style: PALETTE.text, margin: MARGIN }));
    }
    // If it has a subtitle, add it
    if (options?.subtitle) {
        canvases.push((0, text_1.getTextLabel)(options?.subtitle, { width: WIDTH, height: Math.round(ROW_HEIGHT * 0.66), align: 'center', style: PALETTE.text, margin: MARGIN }));
    }
    // Add the actual graph
    canvases.push(c);
    // Return all components joined with a background
    return (0, util_1.fillBackground)((0, util_1.joinCanvasesVertical)(canvases), PALETTE);
}
exports.createBarGraph = createBarGraph;
function renderCalendar(date, events, options) {
    const TILE_WIDTH = options?.tileWidth ?? 160;
    const TILE_HEIGHT = options?.tileHeight ?? 120;
    const firstDay = new Date(date);
    firstDay.setDate(1);
    const endOn = new Date(firstDay);
    endOn.setMonth(endOn.getMonth() + 1);
    const month = date.getMonth();
    const tiles = [];
    const current = new Date(firstDay);
    current.setDate(current.getDate() - current.getDay());
    while (current.toDateString() !== endOn.toDateString() && current.getTime() < endOn.getTime()) {
        const tile = (0, canvas_1.createCanvas)(TILE_WIDTH, TILE_HEIGHT);
        const c = tile.getContext('2d');
        c.fillStyle = '#f1f1f1';
        c.fillRect(0, 0, tile.width, tile.height);
        if (current.getMonth() === month) {
            // Draw any events for this day
            const event = events[current.getDate().toString()] ?? events[`${month + 1}/${current.getDate().toString()}`];
            // Draw background first
            if (event && event.background) {
                const image = event.background;
                // Stretch so that it covers everything
                const scale = Math.max(tile.width / image.width, tile.height / image.height);
                const scaled = (0, util_1.resize)(image, { width: image.width * scale, height: image.height * scale });
                c.drawImage(scaled, Math.round((tile.width - scaled.width) / 2), Math.round((tile.height - scaled.height) / 2));
            }
            // Draw foreground
            if (event && event.foreground) {
                const image = event.foreground;
                // Squeeze so that it fits inside
                const scale = Math.min(tile.width / image.width, tile.height / image.height);
                const scaled = (0, util_1.resize)(image, { width: image.width * scale, height: image.height * scale });
                c.drawImage(scaled, Math.round((tile.width - scaled.width) / 2), Math.round((tile.height - scaled.height) / 2));
            }
            // Draw DOTM
            const dotm = (0, util_1.withOutline)((0, text_1.getTextLabel)(current.getDate().toString(), { height: tile.height / 5, font: `bold ${Math.round(tile.height / 5)}px sans-serif`, style: 'black' }), { expandCanvas: true, thickness: Math.round(tile.height / 60), style: '#f1f1f1' });
            c.drawImage(dotm, 5, 5);
            // Draw text overlay
            if (event && event.text) {
                const text = event.text;
                const height = Math.round(tile.height / (3 + (text.length / 15)));
                const image = (0, text_1.getTextBox)(text, tile.width - 10, height, { font: `bold ${Math.round(0.85 * height)}px sans-serif`, style: 'black' });
                // Squeeze so that it fits inside
                const scale = Math.min((tile.width - 10) / image.width, (tile.height - 10) / image.height);
                const scaled = (0, util_1.resize)(image, { width: image.width * scale, height: image.height * scale });
                const outlined = (0, util_1.withOutline)(scaled, { expandCanvas: true, thickness: Math.round(tile.height / 90), style: '#f1f1f1' });
                c.drawImage(outlined, Math.round((tile.width - outlined.width) / 2), Math.round((tile.height - outlined.height) / 2));
            }
            // Cross the day off if it's in the past
            if (current.getDate() < date.getDate()) {
                c.strokeStyle = 'rgba(255,0,0,0.5)';
                c.lineWidth = 8;
                c.setLineDash([]);
                c.beginPath();
                c.moveTo(0, 0);
                c.lineTo(tile.width, tile.height);
                c.moveTo(tile.width, 0);
                c.lineTo(0, tile.height);
                c.stroke();
            }
        }
        // Draw the border last to frame everything
        c.strokeStyle = 'black';
        c.lineWidth = 5;
        c.setLineDash([]);
        c.strokeRect(0, 0, tile.width, tile.height);
        tiles.push(tile);
        current.setDate(current.getDate() + 1);
    }
    const grid = (0, util_1.joinCanvasesAsEvenGrid)(tiles, { columns: 7 });
    let title = (0, util_1.withOutline)((0, text_1.getTextLabel)(options?.title ?? `Month ${month.toString()}`, { width: grid.width, height: TILE_HEIGHT, style: 'white' }), { style: 'black', thickness: 5 });
    const tbg = options?.titleBackground;
    if (tbg) {
        title = (0, util_1.withBackground)(title, tbg);
    }
    const canvases = [title, grid];
    // Add footer if specified
    if (options?.footer) {
        if (tbg) {
            canvases.push((0, util_1.withBackground)((0, util_1.withOutline)((0, text_1.getTextLabel)(options?.footer, { width: grid.width, height: TILE_HEIGHT / 4, font: `bold ${Math.round(TILE_HEIGHT / 5)}px sans-serif`, style: 'white', align: 'center' }), { style: 'black', thickness: 3 }), tbg));
        }
        else {
            canvases.push((0, text_1.getTextLabel)(options?.footer, { height: TILE_HEIGHT / 5, font: `bold ${Math.round(TILE_HEIGHT / 5)}px sans-serif`, style: 'black', align: 'center' }));
        }
        let footer = (0, text_1.getTextLabel)(options?.footer, { height: TILE_HEIGHT / 5, font: `bold ${Math.round(TILE_HEIGHT / 5)}px sans-serif`, style: 'black', align: 'center' });
        if (tbg) {
            footer = (0, util_1.withBackground)((0, util_1.withOutline)(footer, { style: 'black', thickness: 5 }), tbg);
        }
    }
    return (0, util_1.fillBackground)((0, util_1.joinCanvasesVertical)(canvases, { align: 'center' }), { background: 'white' });
}
exports.renderCalendar = renderCalendar;
async function createLineGraph(data, options) {
    const WIDTH = 640;
    const HEIGHT = 480;
    const TITLE = options?.title ?? 'Line Graph';
    const title = (0, util_1.withDropShadow)((0, text_1.getTextLabel)(TITLE, { font: `${Math.round(HEIGHT / 8)}px sans-serif`, height: Math.round(HEIGHT / 8), align: 'center' }), { expandCanvas: true });
    const xAxisName = options?.x?.label ?? 'X Axis';
    const xLabel = (0, util_1.withDropShadow)((0, text_1.getTextLabel)(xAxisName, { font: `${Math.round(HEIGHT / 16)}px sans-serif`, height: Math.round(HEIGHT / 16), align: 'center' }), { expandCanvas: true });
    const yAxisName = options?.y?.label ?? 'Y Axis';
    const yLabel = (0, util_1.withDropShadow)((0, text_1.getTextLabel)(yAxisName, { font: `${Math.round(HEIGHT / 16)}px sans-serif`, height: Math.round(HEIGHT / 16), align: 'center' }), { expandCanvas: true });
    const rotatedYLabel = (0, util_1.getRotated)(yLabel, 3 * Math.PI / 2);
    // Render the data
    const BORDER_WIDTH = 2;
    const DATA_WIDTH = WIDTH - rotatedYLabel.width - 2 * BORDER_WIDTH;
    const DATA_HEIGHT = HEIGHT - title.height - xLabel.height - 2 * BORDER_WIDTH;
    const canvas = (0, canvas_1.createCanvas)(DATA_WIDTH, DATA_HEIGHT);
    const c = canvas.getContext('2d');
    c.fillStyle = 'white';
    c.fillRect(0, 0, DATA_WIDTH, DATA_HEIGHT);
    const sortedData = data.sort((x, y) => x.x - y.x);
    const minX = Math.min(...sortedData.map(d => d.x));
    const maxX = Math.max(...sortedData.map(d => d.x));
    const xRange = maxX - minX;
    const realMinY = Math.min(...sortedData.map(d => d.y));
    const realMaxY = Math.max(...sortedData.map(d => d.y));
    const realYRange = realMaxY - realMinY;
    const minY = options?.y?.min ?? (realMinY - 0.15 * realYRange);
    const maxY = options?.y?.max ?? (realMaxY + 0.075 * realYRange);
    const yRange = maxY - minY;
    const toChartX = (x) => Math.round(DATA_WIDTH * (x - minX) / xRange);
    const toChartY = (y) => Math.round(DATA_HEIGHT - DATA_HEIGHT * (y - minY) / yRange);
    const stringifyX = options?.x?.stringify ?? ((value) => value.toString());
    const stringifyY = options?.y?.stringify ?? ((value) => value.toString());
    // Draw the grid lines
    const X_SCALE = options?.x?.scale ?? 1;
    for (let x = X_SCALE * Math.round(minX / X_SCALE); x < maxX; x += X_SCALE) {
        c.strokeStyle = 'lightgray';
        c.lineWidth = 2;
        c.setLineDash([]);
        c.beginPath();
        c.moveTo(toChartX(x), 0);
        c.lineTo(toChartX(x), DATA_HEIGHT);
        c.stroke();
    }
    const Y_SCALE = options?.y?.scale ?? 1;
    for (let y = Y_SCALE * Math.round(minY / Y_SCALE); y < maxY; y += Y_SCALE) {
        c.strokeStyle = 'lightgray';
        c.lineWidth = 2;
        c.setLineDash([]);
        c.beginPath();
        c.moveTo(0, toChartY(y));
        c.lineTo(DATA_WIDTH, toChartY(y));
        c.stroke();
    }
    // Draw the data line
    c.strokeStyle = 'blue';
    c.lineWidth = 3;
    c.setLineDash([]);
    c.beginPath();
    for (const { x, y } of sortedData) {
        c.lineTo(toChartX(x), toChartY(y));
    }
    c.stroke();
    // Draw the axis scale labels
    const SCALE_HEIGHT = Math.round(HEIGHT / 24);
    for (let x = X_SCALE * Math.round(minX / X_SCALE); x < maxX; x += X_SCALE) {
        const label = (0, util_1.withBackground)((0, text_1.getTextLabel)(stringifyX(x), { font: `bold ${SCALE_HEIGHT}px sans-serif`, height: SCALE_HEIGHT, style: 'black' }), 'white');
        c.drawImage(label, toChartX(x) - label.width / 2, DATA_HEIGHT - label.height);
    }
    let maxScaleWidth = 0;
    for (let y = Y_SCALE * Math.round(minY / Y_SCALE); y < maxY; y += Y_SCALE) {
        const label = (0, util_1.withBackground)((0, text_1.getTextLabel)(stringifyY(y), { font: `bold ${SCALE_HEIGHT}px sans-serif`, height: SCALE_HEIGHT, style: 'black' }), 'white');
        c.drawImage(label, 0, toChartY(y) - label.height / 2);
        // Keep track of the widest label on this axis
        if (label.width > maxScaleWidth) {
            maxScaleWidth = label.width;
        }
    }
    const POINT_LABEL_HEIGHT = Math.round(HEIGHT / 36);
    // Draw the min point
    if (options?.showMin) {
        let minPoint = undefined;
        for (const point of data) {
            const knownMin = minPoint?.y ?? Number.MAX_SAFE_INTEGER;
            if (point.y < knownMin) {
                minPoint = point;
            }
        }
        if (minPoint) {
            const { x, y } = minPoint;
            // const text = `(${stringifyX(x)}, ${stringifyY(y)})`;
            const text = `▼ ${stringifyY(y)}`;
            const label = (0, util_1.withBackground)((0, text_1.getTextLabel)(text, { font: `bold ${POINT_LABEL_HEIGHT}px sans-serif`, height: POINT_LABEL_HEIGHT, style: 'black' }), 'white');
            const clampedChartX = Math.min(Math.max(maxScaleWidth, toChartX(x) - label.width / 2), DATA_WIDTH - label.width);
            const clampedChartY = Math.min(Math.max(0, toChartY(y) + 4), DATA_HEIGHT - label.height);
            c.drawImage(label, clampedChartX, clampedChartY);
        }
    }
    // Draw the max point
    if (options?.showMax) {
        let maxPoint = undefined;
        for (const point of data) {
            const knownMax = maxPoint?.y ?? Number.MIN_SAFE_INTEGER;
            if (point.y > knownMax) {
                maxPoint = point;
            }
        }
        if (maxPoint) {
            const { x, y } = maxPoint;
            // const text = `(${stringifyX(x)}, ${stringifyY(y)})`;
            const text = `▲ ${stringifyY(y)}`;
            const label = (0, util_1.withBackground)((0, text_1.getTextLabel)(text, { font: `bold ${POINT_LABEL_HEIGHT}px sans-serif`, height: POINT_LABEL_HEIGHT, style: 'black' }), 'white');
            const clampedChartX = Math.min(Math.max(maxScaleWidth, toChartX(x) - label.width / 2), DATA_WIDTH - label.width);
            const clampedChartY = Math.min(Math.max(0, toChartY(y) - 1.5 * label.height), DATA_HEIGHT - label.height);
            c.drawImage(label, clampedChartX, clampedChartY);
        }
    }
    return (0, util_1.joinCanvasesVertical)([
        title,
        (0, util_1.joinCanvasesHorizontal)([
            rotatedYLabel,
            (0, util_1.withBorder)(canvas, { thickness: BORDER_WIDTH, style: 'lightgray' })
        ], { align: 'center' }),
        xLabel
    ], { align: 'center' });
}
exports.createLineGraph = createLineGraph;
function createPieChart(data, options) {
    const HEIGHT = options?.height ?? 256;
    // Render the title first
    let title;
    if (options?.title) {
        const px = Math.round(HEIGHT / 6);
        title = (0, text_1.getTextLabel)(options.title, { width: HEIGHT, height: px, font: `${px}px sans-serif`, style: 'white', align: 'center' });
    }
    const PIE_HEIGHT = HEIGHT - (title?.height ?? 0);
    const RADIUS = Math.round(PIE_HEIGHT / 2);
    const canvas = (0, canvas_1.createCanvas)(PIE_HEIGHT, PIE_HEIGHT);
    const c = canvas.getContext('2d');
    const totalValue = data.map(d => d.value).reduce((x, y) => x + y);
    const radiansPerValue = (Math.PI * 2) / totalValue;
    const sortedData = [...data].sort((x, y) => y.value - x.value);
    // Draw each slice of the pie
    let angle = -Math.PI / 2;
    for (const { value, label, style } of sortedData) {
        const nextAngle = angle + value * radiansPerValue;
        c.moveTo(RADIUS, RADIUS);
        c.beginPath();
        c.arc(RADIUS, RADIUS, RADIUS - 2, angle, nextAngle);
        c.lineTo(RADIUS, RADIUS);
        c.closePath();
        c.fillStyle = style ?? `rgb(${Math.floor(Math.random() * 256)},${Math.floor(Math.random() * 256)},${Math.floor(Math.random() * 256)})`;
        c.fill();
        c.lineWidth = 2;
        c.strokeStyle = 'white';
        c.stroke();
        angle = nextAngle;
    }
    const MARGIN = Math.round(HEIGHT / 32);
    // Construct the legend on the side
    // TODO: This possibly exceeds the requested height. Fix this.
    const rows = [];
    const rowHeight = Math.round(PIE_HEIGHT / Math.max(8, sortedData.length));
    for (const { value, label, style } of sortedData) {
        const box = (0, util_1.rectangle)({ width: rowHeight, height: rowHeight, fillStyle: style });
        const textLabel = (0, text_1.getTextLabel)(label, { margin: 4, height: rowHeight, font: `bold ${rowHeight * 0.9}px sans-serif`, style: 'white', align: 'left' });
        rows.push((0, util_1.joinCanvasesHorizontal)([
            box,
            textLabel
        ], { spacing: MARGIN }));
    }
    // TODO: Expanding the canvas may affect the final size, making it not match the specified height
    return (0, util_1.withDropShadow)((0, util_1.joinCanvasesHorizontal)([
        (0, util_1.joinCanvasesVertical)([
            // TODO: Creating a dummy 1x1 rectangle is not the answer here
            title ?? (0, util_1.rectangle)(),
            canvas
        ], { align: 'center', spacing: MARGIN }),
        (0, util_1.joinCanvasesVertical)(rows, { align: 'left', spacing: MARGIN })
    ], { align: 'center', spacing: MARGIN }), { expandCanvas: true });
}
exports.createPieChart = createPieChart;
function createWordChart(words, options) {
    const WIDTH = options?.width ?? 600;
    const HEIGHT = options?.height ?? 400;
    const SPACING = options?.spacing ?? 1;
    const MAX_WORD_HEIGHT = options?.maxWordHeight ?? Math.round(HEIGHT / 6);
    const FONT_FAMILY = options?.fontFamily ?? 'sans-serif';
    if (words.length === 0) {
        throw new Error('Cannot make a word chart with no words');
    }
    const sortedWords = words.sort((x, y) => y.prevalence - x.prevalence);
    const maxPrevalence = Math.max(...words.map(w => w.prevalence));
    ;
    const intersects = (r1, r2) => {
        return r1.x < r2.x + r2.width
            && r1.x + r1.width > r2.x
            && r1.y < r2.y + r2.height
            && r1.y + r1.height > r2.y;
    };
    const inBounds = (r) => {
        return r.x >= 0
            && r.x + r.width <= WIDTH
            && r.y >= 0
            && r.y + r.height <= HEIGHT;
    };
    const shuffle = (l) => {
        for (let i = l.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [l[i], l[j]] = [l[j], l[i]];
        }
        return l;
    };
    const canvas = (0, canvas_1.createCanvas)(WIDTH, HEIGHT);
    const c = canvas.getContext('2d');
    ;
    const X_STEP = 4;
    const Y_STEP = 4;
    let remainingCoordinates = [];
    for (let x = 0; x < WIDTH; x += X_STEP) {
        for (let y = 0; y < HEIGHT; y += Y_STEP) {
            remainingCoordinates.push({ x, y });
        }
    }
    // Shuffle remaining coordinates
    // remainingCoordinates.sort((x, y) => 0.5 - Math.random());
    shuffle(remainingCoordinates);
    // remainingCoordinates.reverse();
    // remainingCoordinates.reverse();
    // const centerX = Math.round(WIDTH / 2);
    // const centerY = Math.round(HEIGHT / 2);
    // // Sort based on distance from center
    // const d = (c: Coordinates): number => {
    //     return Math.sqrt(Math.pow(c.x - centerX, 2) + Math.pow(c.y - centerY, 2));
    // };
    // remainingCoordinates.sort((a, b) => d(a) - d(b));
    const rectangles = [];
    // Go through each word
    for (const word of sortedWords) {
        const text = word.text;
        const prevalance = word.prevalence;
        const relative = prevalance / maxPrevalence;
        let heightMultiplier = 1;
        while (heightMultiplier > 0.005) {
            // TODO: If the power is 2 or 3, less prevalent words may be too small
            const POWER = 1;
            const targetHeight = Math.max(1, Math.round(MAX_WORD_HEIGHT * Math.pow(relative, POWER) * heightMultiplier));
            let image;
            if (typeof text === 'string') {
                image = (0, text_1.getTextLabel)(text, { height: targetHeight, style: `rgba(255,255,255,${0.25 + (0.75 * relative)})`, font: `bold ${targetHeight}px ${FONT_FAMILY}`, fitDescent: true });
            }
            else {
                // console.log(`targetHeight=${targetHeight}`);
                image = (0, util_1.resize)(text, { height: targetHeight });
            }
            // TODO: This will actually result in twice the amount of spacing
            const label = (0, util_1.withMargin)(image, { top: 1, bottom: 1, left: SPACING, right: SPACING });
            // Get the first coordinate that can fit this label
            const selected = remainingCoordinates.find(c => {
                const r = {
                    x: c.x,
                    y: c.y,
                    width: label.width,
                    height: label.height
                };
                return inBounds(r) && rectangles.every(r2 => !intersects(r, r2));
            });
            // If no valid coordinates, abort
            if (!selected) {
                heightMultiplier *= 0.9;
                // console.log(`No coords for ${text}, reducing mult to ${heightMultiplier}`);
                continue;
            }
            // Pick one at random
            // const selected = validCoordinates[Math.floor(Math.random() * validCoordinates.length)];
            // Draw the rectangle
            c.drawImage(label, selected.x, selected.y);
            // Add to the list of rectangles
            const r = {
                x: selected.x,
                y: selected.y,
                width: label.width,
                height: label.height
            };
            rectangles.push(r);
            // Narrow down the list of remaining base coordinates
            remainingCoordinates = remainingCoordinates.filter(c => {
                const r2 = {
                    x: c.x,
                    y: c.y,
                    width: 1,
                    height: 1
                };
                return !intersects(r, r2);
            });
            // console.log(`Drew "${text}" at height ${label.height}, ${remainingCoordinates.length} remaining coords`);
            break;
        }
    }
    // TODO: Temp logic to see the remaining coordinates
    // remainingCoordinates.forEach((coords, i) => {
    //     const { x, y } = coords;
    //     c.fillStyle = `rgba(0,0,0,${1-(i/remainingCoordinates.length)})`;
    //     c.fillRect(x, y, 2, 2);
    // });
    // const serialized = remainingCoordinates.map(c => JSON.stringify(c));
    // console.log(serialized.sort());
    return canvas;
}
exports.createWordChart = createWordChart;
//# sourceMappingURL=graphs.js.map