/*
==========================================================
 SynopticJS v3
 <script src="synoptic.js"></script>
 <json>{ "Título": { "A": {}, "B": {} } }</json>
==========================================================
*/

(function () {

    const style = document.createElement("style");
    style.textContent = `

    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');

    html, body {
        margin: 0;
        padding: 0;
        width: 100%;
        height: 100%;
        overflow: hidden;
        background: #0d0d10;
    }

    .snp-canvas {
        position: fixed;
        inset: 0;
        width: 100vw;
        height: 100vh;
        overflow: hidden;
        background: #0d0d10;
        cursor: grab;
        font-family: 'Inter', 'Segoe UI', system-ui, sans-serif;
    }

    .snp-canvas.snp-dragging {
        cursor: grabbing;
        user-select: none;
    }

    .snp-canvas::after {
        content: '';
        position: fixed;
        inset: 0;
        pointer-events: none;
        box-shadow:
            inset 60px 0 80px -20px #0d0d10,
            inset -60px 0 80px -20px #0d0d10,
            inset 0 60px 80px -20px #0d0d10,
            inset 0 -60px 80px -20px #0d0d10;
        z-index: 20;
    }

    .snp-tree {
        position: absolute;
        top: 0;
        left: 0;
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        padding: 120px 160px 160px;
        will-change: transform;
    }

    .snp-row {
        display: flex;
        justify-content: center;
        align-items: flex-start;
        gap: 24px;
        position: relative;
    }

    .snp-col {
        display: flex;
        flex-direction: column;
        align-items: center;
        position: relative;
    }

    .snp-spacer { height: 68px; }

    .snp-node {
        position: relative;
        z-index: 2;
        border-radius: 10px;
        padding: 11px 20px;
        font-size: 13.5px;
        font-weight: 500;
        letter-spacing: 0.01em;
        text-align: center;
        white-space: nowrap;
        background: #131318;
        border: 1px solid #24242e;
        transition: border-color 0.18s, background 0.18s;
        user-select: none;
        line-height: 1.4;
        color: #cbd5e1;
    }

    .snp-node:hover { background: #1a1a22; border-color: #3a3a4a; }

    .snp-d0 {
        font-size: 15px; font-weight: 600; letter-spacing: -0.01em;
        padding: 13px 28px; color: #e2e8f0;
        border-color: #2a2d3e; background: #141420;
    }
    .snp-d0::before {
        content: ''; position: absolute; inset: 0; border-radius: 10px;
        background: linear-gradient(135deg, rgba(124,131,253,0.09), transparent 60%);
        pointer-events: none;
    }
    .snp-d0:hover { border-color: rgba(124,131,253,0.38); }

    .snp-d1 { color: #cbd5e1; border-color: #1e3045; }
    .snp-d1:hover { border-color: rgba(56,189,248,0.33); }

    .snp-d2 { color: #b0bac8; border-color: #1c3030; font-weight: 400; font-size: 13px; }
    .snp-d2:hover { border-color: rgba(52,211,153,0.33); }

    .snp-d3 { color: #9aa3b0; border-color: #2d2218; font-weight: 400; font-size: 12.5px; }
    .snp-d3:hover { border-color: rgba(251,146,60,0.33); }

    .snp-d1 .snp-dot, .snp-d2 .snp-dot, .snp-d3 .snp-dot {
        display: inline-block; width: 6px; height: 6px;
        border-radius: 50%; margin-right: 8px; flex-shrink: 0;
    }
    .snp-d1 .snp-dot { background: #38bdf8; }
    .snp-d2 .snp-dot { background: #34d399; }
    .snp-d3 .snp-dot { background: #fb923c; }

    .snp-label { display: flex; align-items: center; justify-content: center; }

    .snp-svg {
        position: absolute; inset: 0;
        width: 100%; height: 100%;
        pointer-events: none; z-index: 1; overflow: visible;
    }

    .snp-hint {
        position: fixed;
        bottom: 28px;
        left: 50%;
        transform: translateX(-50%);
        font-family: 'Inter', system-ui, sans-serif;
        font-size: 12px;
        color: #3a3a52;
        letter-spacing: 0.04em;
        pointer-events: none;
        z-index: 30;
        transition: opacity 0.6s;
    }

    `;
    document.head.appendChild(style);

    // --------------------------------------------------
    // BUILD TREE
    // --------------------------------------------------

    function buildTree(obj) {
        return Object.keys(obj).map(function(key) {
            return {
                title: key,
                children: (typeof obj[key] === "object" && obj[key] !== null)
                    ? buildTree(obj[key]) : []
            };
        });
    }

    // --------------------------------------------------
    // CREAR NODO
    // --------------------------------------------------

    function createNode(node, depth) {
        var d = Math.min(depth, 3);
        var col = document.createElement("div");
        col.className = "snp-col";

        var box = document.createElement("div");
        box.className = "snp-node snp-d" + d;

        var label = document.createElement("div");
        label.className = "snp-label";

        if (d > 0) {
            var dot = document.createElement("span");
            dot.className = "snp-dot";
            dot.setAttribute("aria-hidden", "true");
            label.appendChild(dot);
        }

        var text = document.createElement("span");
        text.textContent = node.title;
        label.appendChild(text);
        box.appendChild(label);
        col.appendChild(box);
        col.__box = box;

        if (node.children.length > 0) {
            var spacer = document.createElement("div");
            spacer.className = "snp-spacer";
            col.appendChild(spacer);

            var row = document.createElement("div");
            row.className = "snp-row";

            node.children.forEach(function(child) {
                row.appendChild(createNode(child, depth + 1));
            });
            col.appendChild(row);
        }

        return col;
    }

    // --------------------------------------------------
    // CONEXIONES SVG
    // --------------------------------------------------

    function drawConnections(canvas, tree) {
        var old = tree.querySelector(".snp-svg");
        if (old) old.remove();

        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.classList.add("snp-svg");
        svg.setAttribute("aria-hidden", "true");
        tree.appendChild(svg);

        var base = tree.getBoundingClientRect();

        function connectCol(col) {
            var box = col.__box;
            if (!box) return;
            var row = col.querySelector(":scope > .snp-row");
            if (!row) return;

            Array.from(row.children).forEach(function(child) {
                var childBox = child.__box;
                if (!childBox) return;

                var p = box.getBoundingClientRect();
                var c = childBox.getBoundingClientRect();

                var x1 = p.left + p.width / 2 - base.left;
                var y1 = p.bottom - base.top;
                var x2 = c.left + c.width / 2 - base.left;
                var y2 = c.top - base.top;
                var my = y1 + (y2 - y1) * 0.5;

                var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
                path.setAttribute("d", "M " + x1 + " " + y1 + " C " + x1 + " " + my + ", " + x2 + " " + my + ", " + x2 + " " + y2);
                path.setAttribute("stroke", "#2e3048");
                path.setAttribute("stroke-width", "1.5");
                path.setAttribute("fill", "none");
                path.setAttribute("stroke-linecap", "round");

                var dotO = document.createElementNS("http://www.w3.org/2000/svg", "circle");
                dotO.setAttribute("cx", x1); dotO.setAttribute("cy", y1 + 1);
                dotO.setAttribute("r", "2.5"); dotO.setAttribute("fill", "#4a4f72");

                var dotD = document.createElementNS("http://www.w3.org/2000/svg", "circle");
                dotD.setAttribute("cx", x2); dotD.setAttribute("cy", y2 - 1);
                dotD.setAttribute("r", "2"); dotD.setAttribute("fill", "#4a4f72");

                svg.appendChild(path);
                svg.appendChild(dotO);
                svg.appendChild(dotD);

                connectCol(child);
            });
        }

        tree.querySelectorAll(":scope > .snp-row > .snp-col").forEach(connectCol);
        var rootCol = tree.querySelector(":scope > .snp-col");
        if (rootCol) connectCol(rootCol);
    }

    // --------------------------------------------------
    // DRAG-TO-PAN (canvas infinito)
    // --------------------------------------------------

    function makeDraggable(canvas, tree) {
        var dragging = false;
        var startX = 0, startY = 0;
        var panX = 0, panY = 0;

        function apply() {
            tree.style.transform = "translate(" + panX + "px, " + panY + "px)";
        }

        // Sin límites fijos — el espacio es amplio por el padding del árbol
        // Solo evitamos alejarse demasiado (400px extra fuera del árbol)
        function clamp() {
            var vW = window.innerWidth;
            var vH = window.innerHeight;
            var tW = tree.offsetWidth;
            var tH = tree.offsetHeight;
            var slack = 400;

            var minX = -(tW - vW + slack);
            var maxX = slack;
            var minY = -(tH - vH + slack);
            var maxY = slack;

            panX = Math.max(minX, Math.min(maxX, panX));
            panY = Math.max(minY, Math.min(maxY, panY));
        }

        function center() {
            panX = (window.innerWidth  - tree.offsetWidth)  / 2;
            panY = (window.innerHeight - tree.offsetHeight) / 2;
            apply();
        }

        canvas.__center = center;

        canvas.addEventListener("mousedown", function(e) {
            if (e.button !== 0) return;
            dragging = true;
            startX = e.clientX - panX;
            startY = e.clientY - panY;
            canvas.classList.add("snp-dragging");
            e.preventDefault();
        });

        window.addEventListener("mousemove", function(e) {
            if (!dragging) return;
            panX = e.clientX - startX;
            panY = e.clientY - startY;
            clamp();
            apply();
        });

        window.addEventListener("mouseup", function() {
            if (!dragging) return;
            dragging = false;
            canvas.classList.remove("snp-dragging");
        });

        canvas.addEventListener("touchstart", function(e) {
            var t = e.touches[0];
            dragging = true;
            startX = t.clientX - panX;
            startY = t.clientY - panY;
            canvas.classList.add("snp-dragging");
        }, { passive: true });

        window.addEventListener("touchmove", function(e) {
            if (!dragging) return;
            var t = e.touches[0];
            panX = t.clientX - startX;
            panY = t.clientY - startY;
            clamp();
            apply();
        }, { passive: true });

        window.addEventListener("touchend", function() {
            dragging = false;
            canvas.classList.remove("snp-dragging");
        });
    }

    // --------------------------------------------------
    // INIT
    // --------------------------------------------------

    function init() {
        document.querySelectorAll("json").forEach(function(tag) {

            var parsed;
            try {
                parsed = JSON.parse(tag.textContent);
            } catch (err) {
                console.error("[SynopticJS]", err);
                var pre = document.createElement("pre");
                pre.style.cssText = "color:#f87171;padding:16px;font-family:monospace";
                pre.textContent = "JSON inválido: " + err.message;
                tag.replaceWith(pre);
                return;
            }

            // Canvas ocupa todo el viewport
            var canvas = document.createElement("div");
            canvas.className = "snp-canvas";

            var tree = document.createElement("div");
            tree.className = "snp-tree";

            var rootRow = document.createElement("div");
            rootRow.className = "snp-row";

            buildTree(parsed).forEach(function(node) {
                rootRow.appendChild(createNode(node, 0));
            });

            tree.appendChild(rootRow);
            canvas.appendChild(tree);

            // Hint de arrastre
            var hint = document.createElement("div");
            hint.className = "snp-hint";
            hint.textContent = "mantené click y arrastrá para explorar";
            canvas.appendChild(hint);

            // Ocultar hint al primer drag
            canvas.addEventListener("mousedown", function() {
                hint.style.opacity = "0";
            }, { once: true });

            tag.replaceWith(canvas);
            makeDraggable(canvas, tree);

            requestAnimationFrame(function() {
                requestAnimationFrame(function() {
                    drawConnections(canvas, tree);
                    if (canvas.__center) canvas.__center();
                });
            });

            window.addEventListener("resize", function() {
                drawConnections(canvas, tree);
            });
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }

})();
