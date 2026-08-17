/* =====================================================
   ADVANCED SCIENTIFIC CALCULATOR
===================================================== */


/* =====================================================
   ELEMENTS
===================================================== */

const display =
    document.getElementById("display");

const expressionBox =
    document.getElementById("expression");

const historyBox =
    document.getElementById("history");

const historyCount =
    document.getElementById("historyCount");

const memoryValue =
    document.getElementById("memoryValue");

const modeBtn =
    document.getElementById("modeBtn");

const modeText =
    document.getElementById("modeText");

const calculatorScreen =
    document.getElementById("calculatorScreen");

const menuScreen =
    document.getElementById("menuScreen");

const historyScreen =
    document.getElementById("historyScreen");

const memoryScreen =
    document.getElementById("memoryScreen");


/* =====================================================
   VARIABLES
===================================================== */

let angleMode = "DEG";

let memory = 0;

let answer = 0;

let history = [];

let justCalculated = false;


/* =====================================================
   MENU / SCREENS
===================================================== */

function hideAllScreens() {

    calculatorScreen.style.display = "none";

    menuScreen.classList.remove("active");

    historyScreen.classList.remove("active");

    memoryScreen.classList.remove("active");
}


function openMenu() {

    hideAllScreens();

    menuScreen.classList.add("active");
}


function openHistory() {

    hideAllScreens();

    historyScreen.classList.add("active");

    renderHistory();
}


function openMemory() {

    hideAllScreens();

    memoryScreen.classList.add("active");

    updateMemoryDisplay();
}


function closeSecondaryScreen() {

    hideAllScreens();

    calculatorScreen.style.display = "block";
}


/* =====================================================
   DISPLAY
===================================================== */

function appendValue(value) {

    if (
        display.value === "Error" ||
        display.value === "Infinity"
    ) {

        display.value = "";
    }


    if (justCalculated) {

        if (
            /^[0-9.]$/.test(value) ||
            value === "(" ||
            value === "π" ||
            value === "e"
        ) {

            display.value = "";
        }

        justCalculated = false;
    }


    display.value += value;
}


function clearDisplay() {

    display.value = "";

    expressionBox.textContent = "";

    justCalculated = false;
}


function deleteLast() {

    if (
        display.value === "Error" ||
        display.value === "Infinity"
    ) {

        clearDisplay();

        return;
    }


    display.value =
        display.value.slice(0, -1);
}


/* =====================================================
   MODE
===================================================== */

function toggleMode() {

    angleMode =
        angleMode === "DEG"
            ? "RAD"
            : "DEG";


    modeBtn.textContent =
        angleMode;

    modeText.textContent =
        angleMode;
}


/* =====================================================
   ANGLE
===================================================== */

function toRadians(value) {

    return angleMode === "DEG"
        ? value * Math.PI / 180
        : value;
}


function fromRadians(value) {

    return angleMode === "DEG"
        ? value * 180 / Math.PI
        : value;
}


/* =====================================================
   EXPRESSION ENGINE
===================================================== */

function evaluateExpression(input) {

    let exp = input;


    /* Constants */

    exp = exp.replace(
        /π/g,
        "Math.PI"
    );

    exp = exp.replace(
        /\be\b/g,
        "Math.E"
    );


    /* Power */

    exp = exp.replace(
        /\^/g,
        "**"
    );


    /* Percentage */

    exp = exp.replace(
        /(\d+(?:\.\d+)?)%/g,
        "($1/100)"
    );


    /* Operators */

    exp = exp.replace(
        /×/g,
        "*"
    );

    exp = exp.replace(
        /÷/g,
        "/"
    );

    exp = exp.replace(
        /−/g,
        "-"
    );


    /*
       Security check
    */

    const safeExpression =
        /^[0-9+\-*/().\s*]+(?:(?:Math\.(?:PI|E))[0-9+\-*/().\s]*)*$/i;


    if (!safeExpression.test(exp)) {

        throw new Error(
            "Invalid expression"
        );
    }


    const result =
        Function(
            `"use strict"; return (${exp})`
        )();


    if (
        typeof result !== "number" ||
        !Number.isFinite(result)
    ) {

        throw new Error(
            "Math error"
        );
    }


    return result;
}


/* =====================================================
   FORMAT
===================================================== */

function formatResult(value) {

    if (Object.is(value, -0)) {

        value = 0;
    }


    if (
        Math.abs(value) >= 1e12 ||
        (
            Math.abs(value) > 0 &&
            Math.abs(value) < 1e-9
        )
    ) {

        return value.toExponential(8);
    }


    return Number(
        value.toFixed(12)
    ).toString();
}


/* =====================================================
   CALCULATE
===================================================== */

function calculate() {

    const input =
        display.value.trim();


    if (!input) {

        return;
    }


    try {

        const result =
            evaluateExpression(input);


        const formatted =
            formatResult(result);


        expressionBox.textContent =
            input + " =";


        display.value =
            formatted;


        answer =
            result;


        justCalculated =
            true;


        addHistory(
            input,
            formatted
        );


    } catch (error) {

        expressionBox.textContent =
            input;


        display.value =
            "Error";


        justCalculated =
            true;
    }
}


/* =====================================================
   SCIENTIFIC
===================================================== */

function scientific(type) {

    if (
        !display.value ||
        display.value === "Error"
    ) {

        return;
    }


    try {

        const value =
            evaluateExpression(
                display.value
            );


        let result;


        switch (type) {


            case "sin":

                result =
                    Math.sin(
                        toRadians(value)
                    );

                break;


            case "cos":

                result =
                    Math.cos(
                        toRadians(value)
                    );

                break;


            case "tan":

                result =
                    Math.tan(
                        toRadians(value)
                    );

                break;


            case "asin":

                result =
                    fromRadians(
                        Math.asin(value)
                    );

                break;


            case "acos":

                result =
                    fromRadians(
                        Math.acos(value)
                    );

                break;


            case "atan":

                result =
                    fromRadians(
                        Math.atan(value)
                    );

                break;


            case "log":

                if (value <= 0) {

                    throw new Error();
                }

                result =
                    Math.log10(value);

                break;


            case "ln":

                if (value <= 0) {

                    throw new Error();
                }

                result =
                    Math.log(value);

                break;


            case "sqrt":

                if (value < 0) {

                    throw new Error();
                }

                result =
                    Math.sqrt(value);

                break;


            case "square":

                result =
                    value ** 2;

                break;


            case "cube":

                result =
                    value ** 3;

                break;


            case "inverse":

                if (value === 0) {

                    throw new Error();
                }

                result =
                    1 / value;

                break;


            case "percent":

                result =
                    value / 100;

                break;


            case "abs":

                result =
                    Math.abs(value);

                break;


            default:

                return;
        }


        const formatted =
            formatResult(result);


        expressionBox.textContent =
            `${type}(${display.value})`;


        display.value =
            formatted;


        answer =
            result;


        justCalculated =
            true;


    } catch (error) {

        display.value =
            "Error";

        justCalculated =
            true;
    }
}


/* =====================================================
   FACTORIAL
===================================================== */

function factorial() {

    if (!display.value) {

        return;
    }


    try {

        const value =
            evaluateExpression(
                display.value
            );


        if (
            value < 0 ||
            !Number.isInteger(value) ||
            value > 170
        ) {

            throw new Error();
        }


        let result = 1;


        for (
            let i = 2;
            i <= value;
            i++
        ) {

            result *= i;
        }


        expressionBox.textContent =
            `${value}!`;


        display.value =
            formatResult(result);


        answer =
            result;


        justCalculated =
            true;


    } catch (error) {

        display.value =
            "Error";

        justCalculated =
            true;
    }
}


/* =====================================================
   MEMORY
===================================================== */

function getCurrentValue() {

    try {

        return evaluateExpression(
            display.value || "0"
        );

    } catch {

        return 0;
    }
}


function updateMemoryDisplay() {

    memoryValue.textContent =
        formatResult(memory);
}


function memoryClear() {

    memory = 0;

    expressionBox.textContent =
        "Memory cleared";

    updateMemoryDisplay();
}


function memoryRecall() {

    display.value =
        formatResult(memory);

    expressionBox.textContent =
        "Memory recall";

    justCalculated =
        true;

    updateMemoryDisplay();
}


function memoryAdd() {

    memory +=
        getCurrentValue();

    expressionBox.textContent =
        "Memory +";

    updateMemoryDisplay();
}


function memorySubtract() {

    memory -=
        getCurrentValue();

    expressionBox.textContent =
        "Memory −";

    updateMemoryDisplay();
}


/* =====================================================
   ANSWER
===================================================== */

function useAnswer() {

    appendValue(
        formatResult(answer)
    );
}


/* =====================================================
   HISTORY
===================================================== */

function addHistory(
    expression,
    result
) {

    history.unshift({

        expression:
            expression,

        result:
            result
    });


    if (history.length > 50) {

        history.pop();
    }


    renderHistory();
}


function renderHistory() {

    historyBox.innerHTML = "";


    historyCount.textContent =
        `${history.length} calculation${history.length === 1 ? "" : "s"}`;


    if (history.length === 0) {

        historyBox.innerHTML = `

            <div class="history-item">

                <div class="history-expression">
                    No calculations yet
                </div>

            </div>

        `;

        return;
    }


    history.forEach(
        function(item) {

            const div =
                document.createElement(
                    "div"
                );


            div.className =
                "history-item";


            const exp =
                document.createElement(
                    "div"
                );


            exp.className =
                "history-expression";


            exp.textContent =
                item.expression;


            const result =
                document.createElement(
                    "div"
                );


            result.className =
                "history-result";


            result.textContent =
                item.result;


            div.appendChild(exp);

            div.appendChild(result);


            div.addEventListener(
                "click",
                function() {

                    display.value =
                        item.result;


                    expressionBox.textContent =
                        item.expression + " =";


                    justCalculated =
                        true;


                    closeSecondaryScreen();
                }
            );


            historyBox.appendChild(
                div
            );

        }
    );
}


function clearHistory() {

    history = [];

    renderHistory();
}


/* =====================================================
   KEYBOARD SUPPORT
===================================================== */

document.addEventListener(
    "keydown",
    function(event) {

        const key =
            event.key;


        /* Numbers */

        if (
            /^[0-9]$/.test(key)
        ) {

            appendValue(key);

            event.preventDefault();

            return;
        }


        /* Operators */

        if (
            [
                "+",
                "-",
                "*",
                "/",
                ".",
                "(",
                ")",
                "^"
            ].includes(key)
        ) {

            appendValue(key);

            event.preventDefault();

            return;
        }


        /* Enter */

        if (
            key === "Enter" ||
            key === "="
        ) {

            calculate();

            event.preventDefault();

            return;
        }


        /* Backspace */

        if (
            key === "Backspace"
        ) {

            deleteLast();

            event.preventDefault();

            return;
        }


        /* Escape */

        if (
            key === "Escape"
        ) {

            clearDisplay();

            event.preventDefault();

            return;
        }


        /* Delete */

        if (
            key === "Delete"
        ) {

            clearDisplay();

            event.preventDefault();

            return;
        }


        /* Percentage */

        if (
            key === "%"
        ) {

            scientific("percent");

            event.preventDefault();

            return;
        }

    }
);


/* =====================================================
   INITIALIZE
===================================================== */

display.value = "";

modeBtn.textContent =
    angleMode;

modeText.textContent =
    angleMode;

updateMemoryDisplay();

renderHistory();