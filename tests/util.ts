import fs from 'fs';
import { getTextBox, getTextLabel } from '../src/text';
import { alpha, applyMask, fillBackground, fillWithMask, fromWebp, getRotated, isWebpBuffer, joinCanvasesAsEvenGrid, joinCanvasesHorizontal, joinCanvasesVertical, loadImage2, rectangle, resize, skew, superimpose, warpAlongX, withBackground, withBorder, withDropShadow, withOutline, withRoundedCorners } from '../src/util';
import { expect } from 'chai';
import { Canvas, Image, createCanvas, loadImage } from 'canvas';
import { readFile } from 'fs/promises';

const lorem = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Curabitur tincidunt et ante eget dictum. Pellentesque auctor magna purus, et tincidunt risus lobortis eu. Phasellus ut mi odio. Fusce tempor, justo in facilisis cursus, arcu augue tristique turpis, vel mollis libero nisl vel risus. Quisque lectus est, tincidunt non tempus nec, tristique at augue. Donec ut ex rhoncus, fermentum urna nec, consectetur turpis. Donec quis sagittis sem, vel ornare purus. Nulla sed nulla nisl. Sed vehicula sapien suscipit maximus hendrerit. Mauris ut erat quis leo ornare condimentum. Vivamus odio tellus, rutrum nec cursus quis, aliquet nec ligula. Nulla tincidunt cursus tellus, sed porttitor arcu malesuada sit amet. Integer non justo dapibus, suscipit quam eget, vulputate leo. In accumsan rhoncus eros, a euismod odio condimentum eget. Phasellus erat eros, eleifend sit amet quam ac, facilisis faucibus odio.';

describe('General Util tests', () => {
    const maskHelloText = getTextLabel('Hello, World!', { width: 1000, height: 250, style: 'darkgreen', align: 'center' });
    let maskDice: Image;
    let maskAlert: Image;
    let maskGuy: Image;
    let maskLeaf: Image;
    let maskVial: Image;
    let poster: Image;

    before(async () => {
        maskDice = await loadImage('assets/dice.png');
        maskAlert = await loadImage('assets/alert.png');
        maskGuy = await loadImage('assets/guy.png');
        maskLeaf = await loadImage('assets/leaf.png');
        maskVial = await loadImage('assets/vial.png');
        poster = await loadImage('assets/poster.png');
    });

    it('can join canvases horizontally', () => {
        const a = resize(maskAlert, { height: 32 });
        const alerts = [a, a, a, a, a, a, a, a];
        // Draw a canvas at ideal width
        const c1 = joinCanvasesHorizontal(alerts);
        const c2 = joinCanvasesHorizontal(alerts, { spacing: 16, maxWidth: a.width * 100 });
        // When the ideal width exceeds the max width, compress all canvases
        const c3 = joinCanvasesHorizontal(alerts, { maxWidth: a.width * 4, spacing: 16 });
        const c4 = joinCanvasesHorizontal(alerts, { maxWidth: a.width * 6 });
        const c5 = joinCanvasesHorizontal(alerts, { maxWidth: a.width * 8 });
        const c6 = joinCanvasesHorizontal([a], { maxWidth: a.width / 2 });
        // In this case, only the spacing will be sacrificed to achieve the max width
        const c7 = joinCanvasesHorizontal(alerts, { maxWidth: a.width * 9, spacing: a.width * 5 });
        const final = fillBackground(joinCanvasesVertical([c1, c2, c3, c4, c5, c6, c7]), { background: 'white' });
        fs.writeFileSync('/tmp/node-canvas-utils/joinCanvasesHorizontal.png', final.toBuffer());
        expect(fs.existsSync('/tmp/node-canvas-utils/joinCanvasesHorizontal.png')).is.true;
    });

    it('can join canvases vertically', () => {
        const a = resize(maskAlert, { width: 32 });
        const alerts = [a, a, a, a, a, a, a, a];
        // Draw a canvas at ideal height
        const c1 = joinCanvasesVertical(alerts);
        const c2 = joinCanvasesVertical(alerts, { spacing: 16, maxHeight: a.height * 100 });
        // When the ideal height exceeds the max height, compress all canvases
        const c3 = joinCanvasesVertical(alerts, { maxHeight: a.height * 4, spacing: 16 });
        const c4 = joinCanvasesVertical(alerts, { maxHeight: a.height * 6 });
        const c5 = joinCanvasesVertical(alerts, { maxHeight: a.height * 8 });
        const c6 = joinCanvasesVertical([a], { maxHeight: a.height / 2 });
        // In this case, only the spacing will be sacrificed to achieve the max height
        const c7 = joinCanvasesVertical(alerts, { maxHeight: a.height * 9, spacing: a.height * 5 });
        const final = fillBackground(joinCanvasesHorizontal([c1, c2, c3, c4, c5, c6, c7]), { background: 'white' });
        fs.writeFileSync('/tmp/node-canvas-utils/joinCanvasesVertical.png', final.toBuffer());
        expect(fs.existsSync('/tmp/node-canvas-utils/joinCanvasesVertical.png')).is.true;
    });

    it('can join canvases as an even grid', () => {
        // TODO: This one just tests automatic square grids, lets add more test cases for different parameters
        const rdm = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo));
        const canvases: (Canvas | Image)[] = [];
        if (Math.random() < 0.5) {
            canvases.push(resize(maskDice, { height: rdm(200, 300) }));
        }
        if (Math.random() < 0.5) {
            canvases.push(resize(maskLeaf, { height: rdm(150, 250) }));
        }
        if (Math.random() < 0.5) {
            canvases.push(resize(maskGuy, { height: rdm(100, 200) }));
        }
        if (Math.random() < 0.5) {
            canvases.push(resize(maskVial, { height: rdm(50, 150) }));
        }
        if (Math.random() < 0.5) {
            canvases.push(resize(maskAlert, { height: rdm(10, 20) }));
        }
        const n = Math.floor(Math.random() * 30);
        for (let i = 0; i < n; i++) {
            canvases.push(getTextLabel(`${i}`, { height: Math.floor(12 + Math.random() * 150), style: 'black' }));
        }
        canvases.sort((x, y) => Math.random() - Math.random());
        const final = fillBackground(joinCanvasesAsEvenGrid(canvases), { background: 'white' });
        fs.writeFileSync('/tmp/node-canvas-utils/joinCanvasesAsEvenGrid.png', final.toBuffer());
        expect(fs.existsSync('/tmp/node-canvas-utils/joinCanvasesAsEvenGrid.png')).is.true;
    });

    it('can superimpose images on top of each other', () => {
        const textBox = getTextBox(lorem, 800, 32);
        const smallTextBox = getTextBox(lorem, 400, 16);
        const centerText = getTextLabel('Center Me', { height: 48, style: 'red' });
        const topText = getTextLabel('I am on top', { height: 48, style: 'green' });
        const bottomRightText = getTextLabel('BottomRight', { height: 48, style: 'blue' });
        const smallestTextBox = getTextBox(lorem, 100, 12);
        const c1 = superimpose([textBox, smallTextBox, centerText]);
        const c2 = superimpose([c1, topText], { verticalAlign: 'top' });
        const c3 = superimpose([c2, bottomRightText], { verticalAlign: 'bottom', horizontalAlign: 'right' });
        const c4 = superimpose([c3, smallestTextBox], { verticalAlign: 'center', horizontalAlign: 'left' });
        const final = fillBackground(c4, { background: 'black' });
        fs.writeFileSync('/tmp/node-canvas-utils/superimpose.png', final.toBuffer());
        expect(fs.existsSync('/tmp/node-canvas-utils/superimpose.png')).is.true;
    });

    it('can rotate images', () => {
        const canvases: Canvas[] = [
            withBorder(withBorder(getTextLabel('None', { height: 48 }), { style: 'blue' }), { style: 'red' })
        ];

        for (let i = 0; i < Math.PI * 2; i += Math.PI / 12) {
            canvases.push(withBorder(getRotated(withBorder(getTextLabel(`${i.toFixed(3)}`, { height: 48 }), { style: 'blue' }), i), { style: 'red' }))
        }

        const final = withBackground(joinCanvasesAsEvenGrid(canvases), 'black');

        fs.writeFileSync('/tmp/node-canvas-utils/getRotated.png', final.toBuffer());
        expect(fs.existsSync('/tmp/node-canvas-utils/getRotated.png')).is.true;
    });

    it('can apply a mask to an image', () => {
        const c1 = applyMask(maskDice, maskHelloText);
        const final = fillBackground(joinCanvasesVertical([c1]), { background: 'white' });
        fs.writeFileSync('/tmp/node-canvas-utils/applyMask.png', final.toBuffer());
        expect(fs.existsSync('/tmp/node-canvas-utils/applyMask.png')).is.true;
    });

    it('can fill colors with a mask', () => {
        const c1 = fillWithMask('blue', maskDice);
        const c2 = fillWithMask('rgba(200,0,0,0.5)', maskDice);
        const final = fillBackground(joinCanvasesVertical([maskDice, c1, c2]), { background: 'white' });
        fs.writeFileSync('/tmp/node-canvas-utils/fillWithMask.png', final.toBuffer());
        expect(fs.existsSync('/tmp/node-canvas-utils/fillWithMask.png')).is.true;
    });

    it('can draw drop shadows', () => {
        // Also, construct a background image to see if the drop shadow is really translucent
        const background = getTextLabel('~~~~~~~~~', { width: 1000, height: 250, style: 'darkred', align: 'center' });

        const c1 = withDropShadow(maskHelloText, { expandCanvas: true, distance: 5 });
        const c2 = withDropShadow(maskHelloText, { expandCanvas: true, distance: 10, angle: Math.PI * 0.66, alpha: 0.1 });
        const c3 = superimpose([
            background,
            withDropShadow(maskHelloText, { expandCanvas: true, distance: 5 })
        ]);
        const final = fillBackground(joinCanvasesVertical([c1, c2, c3]), { background: 'white' });
        fs.writeFileSync('/tmp/node-canvas-utils/withDropShadow.png', final.toBuffer());
        expect(fs.existsSync('/tmp/node-canvas-utils/withDropShadow.png')).is.true;
    });

    it('can draw outlines', () => {
        const c1 = withOutline(maskHelloText, { expandCanvas: true, thickness: 5, quality: 4 });
        const c2 = withOutline(maskHelloText, { expandCanvas: true, thickness: 10, quality: 4 });
        const c3 = withOutline(maskHelloText, { expandCanvas: true, thickness: 7, quality: 8 });
        const c4 = withOutline(maskHelloText, { expandCanvas: true, thickness: 7, quality: 16 });
        const c5 = withOutline(maskHelloText, { expandCanvas: true, thickness: 7, quality: 16, style: 'orange' });
        const c6 = withOutline(maskHelloText, { expandCanvas: true, thickness: 7, quality: 32, style: 'rgba(128,0,0,0.2)' });
        const c7 = withOutline(maskHelloText, { expandCanvas: true, thickness: 10, quality: 2, initialAngle: Math.PI * 0.66 });
        const c8 = withOutline(maskHelloText, { expandCanvas: true, thickness: 10, quality: 1, initialAngle: Math.PI * 1.75 });
        const c9 = withOutline(maskDice, { expandCanvas: true, thickness: 7, quality: 32 });
        const final = fillBackground(joinCanvasesVertical([c1, c2, c3, c4, c5, c6, c7, c8, c9]), { background: 'white' });
        fs.writeFileSync('/tmp/node-canvas-utils/withOutline.png', final.toBuffer());
        expect(fs.existsSync('/tmp/node-canvas-utils/withOutline.png')).is.true;
    });

    it('can draw borders', () => {
        const final = withBackground(joinCanvasesVertical([
            withBorder(getTextLabel('First One')),
            withBorder(getTextLabel('Second One'), { style: 'red' })
        ], { spacing: 8 }), 'gray');

        fs.writeFileSync('/tmp/node-canvas-utils/withBorder.png', final.toBuffer());
        expect(fs.existsSync('/tmp/node-canvas-utils/withBorder.png')).is.true;
    });

    it('can decode .webp buffers', async () => {
        const webp = fs.readFileSync('assets/sample.webp');
        const png = fromWebp(webp);
        const final = fillBackground(joinCanvasesVertical([
            getTextLabel('Decoded from .webp'),
            png,
            getTextLabel('Decoded from .webp, loaded buffer back into Image'),
            await loadImage(png.toBuffer())
        ], { align: 'resize-to-first' }), { background: 'black' });
        fs.writeFileSync('/tmp/node-canvas-utils/fromWebp.png', final.toBuffer());
        expect(fs.existsSync('/tmp/node-canvas-utils/fromWebp.png')).is.true;
    });

    it('can check .webp file signatures', async () => {
        const b1 = await readFile('assets/sample.jpg');
        expect(isWebpBuffer(b1), 'This is a JPG').false;

        const b2 = await readFile('assets/sample.webp');
        expect(isWebpBuffer(b2), 'This is a WEBP').true;

        const b3 = await readFile('assets/sample.png');
        expect(isWebpBuffer(b3), 'This is a PNG').false;

        // Decode WEBP and confirm it's no longer a WEBP
        const b4 = fromWebp(b2);
        expect(isWebpBuffer(b4.toBuffer()), 'This is a WEBP decoded to PNG').false;
    });

    it('can load .webp images directly', async () => {
        const load = async (title: string, url: string) => {
            return joinCanvasesVertical([
                getTextLabel(title),
                resize(await loadImage2(url), { width: 200 })
            ]);
        };
        const final = fillBackground(joinCanvasesAsEvenGrid([
            await load('Online .webp', 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg'),
            await load('Online .jpg', 'https://image.tmdb.org/t/p/w500/pVxwVH461k9u4tUfRewT29DEZ2e.jpg'),
            await load('Another Online .webp', 'https://tinyseo.com/images/blog/webp-images-and-how-they-work-on-shopify-stores.webp'),
            await load('Local .webp', 'assets/sample.webp'),
            await load('Local .png', 'assets/leaf.png')
        ]), { background: 'black' });
        fs.writeFileSync('/tmp/node-canvas-utils/loadImage2.png', final.toBuffer());
        expect(fs.existsSync('/tmp/node-canvas-utils/loadImage2.png')).is.true;
    });

    it('can skew images', async () => {
        const image = await loadImage('assets/poster.png');

        const b = (image: Canvas) => {
            const canvas = createCanvas(image.width, image.height);
            const c = canvas.getContext('2d');
            c.lineWidth = 8;
            c.strokeStyle = 'black';
            c.strokeRect(0, 0, image.width, image.height);
            c.drawImage(image, 0, 0);
            return canvas;
        }

        const final = joinCanvasesHorizontal([
            b(skew(image)),
            b(skew(image, { dx: image.width / 2})),
            b(skew(image, { dx: -image.width / 2})),
            b(skew(image, { dy: image.height / 2})),
            b(skew(image, { dy: -image.height / 2})),
            b(skew(image, { dx: -image.width / 2, dy: -image.height / 2})),
            b(skew(image, { dx: image.width / 2, dy: image.height / 2}))
        ]);

        fs.writeFileSync('/tmp/node-canvas-utils/skew.png', final.toBuffer());
        expect(fs.existsSync('/tmp/node-canvas-utils/skew.png')).is.true;
    });

    it('can warp images along the X axis', async () => {
        const image = await loadImage('assets/poster.png');

        const b = (image: Canvas) => {
            const canvas = createCanvas(image.width, image.height);
            const c = canvas.getContext('2d');
            c.lineWidth = 8;
            c.strokeStyle = 'black';
            c.strokeRect(0, 0, image.width, image.height);
            c.drawImage(image, 0, 0);
            return canvas;
        }

        const final = joinCanvasesAsEvenGrid([
            b(warpAlongX(image)),
            b(warpAlongX(image, { rightY: image.height * 0.25, rightH: image.height * 0.25 })),
            b(warpAlongX(image, { leftY: image.height * 0.25, leftH: image.height * 0.25 })),
            b(warpAlongX(image, { leftY: image.height * 0, leftH: image.height * 0.25, rightY: image.height * 0.5, rightH: image.height * 0.25 })),
            b(warpAlongX(image, { leftY: image.height * 0.05, leftH: image.height * 0.95, rightY: image.height * 0, rightH: image.height * 0.8 }))
        ]);

        fs.writeFileSync('/tmp/node-canvas-utils/warpAlongX.png', final.toBuffer());
        expect(fs.existsSync('/tmp/node-canvas-utils/warpAlongX.png')).is.true;
    });

    it('can create rectangles', () => {
        const rectangles: Canvas[] = [];
        for (let i = 0; i < 64; i++) {
            const x = 32 + Math.floor(Math.random() * 228);
            rectangles.push(rectangle({
                width: 12,
                height: 12,
                fillStyle: i < 32
                    ? `rgb(${Math.floor(Math.random() * x / 2)},${x},${Math.floor(Math.random() * x / 2)})`
                    : `rgb(${x},${Math.floor(Math.random() * x / 2)},${Math.floor(Math.random() * x / 2)})`
            }));
        }

        const final = joinCanvasesAsEvenGrid(rectangles);

        fs.writeFileSync('/tmp/node-canvas-utils/rectangle.png', final.toBuffer());
        expect(fs.existsSync('/tmp/node-canvas-utils/rectangle.png')).is.true;
    });

    it('can apply alphas', () => {
        const canvases: Canvas[] = [];

        const testImage = resize(maskAlert, { height: 32 });

        // Test slightly above 1 and below 0 to ensure it clamps
        for (let a = 1.4; a >= -0.4; a -= 0.1) {
            const image = superimpose([testImage, getTextLabel(a.toFixed(1), { height: 32 })]);
            canvases.push(alpha(image, a));
        }

        const final = withBackground(joinCanvasesAsEvenGrid(canvases), 'black');

        fs.writeFileSync('/tmp/node-canvas-utils/alpha.png', final.toBuffer());
        expect(fs.existsSync('/tmp/node-canvas-utils/alpha.png')).is.true;
    });

    it('can round corners', () => {
        const canvases: Canvas[] = [];

        // Test radii larger than half the width to ensure nothing happens
        for (let a = 0.6; a >= 0; a -= 0.05) {
            const radius = Math.round(poster.width * a);
            const image = superimpose([withRoundedCorners(poster, radius), getTextLabel(a.toFixed(2), { height: poster.height / 4 })]);
            canvases.push(withBorder(image, { thickness: 2, style: 'red' }));
        }

        const final = withBackground(joinCanvasesAsEvenGrid(canvases), 'black');

        fs.writeFileSync('/tmp/node-canvas-utils/withRoundedCorners.png', final.toBuffer());
        expect(fs.existsSync('/tmp/node-canvas-utils/withRoundedCorners.png')).is.true;
    });

    // TODO: This doesn't seem to work
    // it('can blur images', () => {
    //     const label = getTextLabel('Hello, World!', { height: 64, style: 'white' });
    //     const final = joinCanvasesAsEvenGrid([
    //         withBlur(label, { radius: 1 }),
    //         withBlur(label, { radius: 2 }),
    //         withBlur(label, { radius: 3 }),
    //         withBlur(label, { radius: 4 })
    //     ]);

    //     fs.writeFileSync('/tmp/node-canvas-utils/withBlur.png', final.toBuffer());
    //     expect(fs.existsSync('/tmp/node-canvas-utils/withBlur.png')).is.true;
    // });
});
