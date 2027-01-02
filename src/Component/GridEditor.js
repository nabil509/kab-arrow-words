/**
 * This file is part of Kabyle Arrow Words Game. See COPYING.md for license details.
 *
 * @author    Nabil S. <nabil509 at gmail dot com>
 * @copyright nabil509
 * @license   http://www.gnu.org/licenses/gpl.html GNU General Public License (GPL v3)
 */

import React from "react";
import { toUpper } from "../tools";

const ARROWS = {
    r: "\u25BA",
    l: "\u25C4",
    t: "\u25B2",
    b: "\u25BC"
};

const emptyGrid = (rows, cols) =>
    Array.from({ length: rows }, () => Array.from({ length: cols }, () => ({ type: "letter", letter: "", borders: [] })));

const borderLabel = {
    r: "Deg uyeffus",
    l: "Deg uzelmaḍ",
    t: "S ufella",
    b: "S wadda"
};

const arrowLabel = {
    r: "Ɣer uyeffus",
    l: "Ɣer uzelmaḍ",
    t: "D asawen",
    b: "D akessar"
};

export default class GridEditor extends React.Component {
    constructor(props) {
        super(props);

        this.state = {
            grid: emptyGrid(12, 8),
            rows: 12,
            cols: 8,
            selected: { row: 0, col: 0 },
            exported: ""
        };

        this.handleCellClick = this.handleCellClick.bind(this);
        this.handleLetterChange = this.handleLetterChange.bind(this);
        this.handleBorderChange = this.handleBorderChange.bind(this);
        this.handleDefinitionChange = this.handleDefinitionChange.bind(this);
        this.handleDefinitionPositionChange = this.handleDefinitionPositionChange.bind(this);
        this.handleDefinitionDirectionChange = this.handleDefinitionDirectionChange.bind(this);
    }

    selectedCell() {
        const { row, col } = this.state.selected;
        return this.state.grid[row][col];
    }

    updateSelected(updater) {
        this.setState(state => {
            const grid = state.grid.map(row => row.map(cell => ({ ...cell, borders: [...(cell.borders || [])], definitions: (cell.definitions || []).map(def => ({ ...def })) })));
            const cell = grid[state.selected.row][state.selected.col];
            updater(cell);
            return { grid: grid };
        });
    }

    handleCellClick(row, col) {
        this.setState({ selected: { row: row, col: col }, exported: "" });
    }

    setCellType(type) {
        this.updateSelected(cell => {
            cell.type = type;
            if (type === "definition") {
                cell.borders = [];
            }
            if (type === "definition" && (!cell.definitions || cell.definitions.length === 0)) {
                cell.definitions = [{ text: "", position: "r", direction: "r" }];
            }
        });

        if (type === "definition") {
            this.clearBordersAroundSelected();
        }
    }

    handleLetterChange(e) {
        const letter = toUpper(e.target.value).slice(-1);
        this.updateSelected(cell => {
            cell.letter = letter;
        });
    }

    handleBorderChange(border) {
        if (!this.canSetBorder(border)) {
            return;
        }

        this.updateSelected(cell => {
            cell.borders = cell.borders || [];
            cell.borders = cell.borders.includes(border) ?
                cell.borders.filter(item => item !== border) :
                cell.borders.concat(border);
        });
    }

    canSetBorder(border) {
        const { row, col } = this.state.selected;
        const cell = this.state.grid[row][col];

        if (cell.type !== "letter") {
            return false;
        }

        const neighbors = {
            r: [row, col + 1, "l"],
            l: [row, col - 1, "r"],
            t: [row - 1, col, "b"],
            b: [row + 1, col, "t"]
        };

        const neighbor = neighbors[border];
        if (!neighbor) {
            return false;
        }

        const adjacent = this.state.grid[neighbor[0]] && this.state.grid[neighbor[0]][neighbor[1]];
        return Boolean(adjacent && adjacent.type === "letter");
    }

    clearBordersAroundSelected() {
        this.setState(state => {
            const grid = state.grid.map(row => row.map(cell => ({
                ...cell,
                borders: [...(cell.borders || [])],
                definitions: (cell.definitions || []).map(def => ({ ...def }))
            })));
            const { row, col } = state.selected;
            const directions = [
                [row, col + 1, "l"],
                [row, col - 1, "r"],
                [row - 1, col, "b"],
                [row + 1, col, "t"]
            ];

            directions.forEach(([neighborRow, neighborCol, border]) => {
                const neighbor = grid[neighborRow] && grid[neighborRow][neighborCol];
                if (neighbor) {
                    neighbor.borders = (neighbor.borders || []).filter(item => item !== border);
                }
            });

            return { grid: grid };
        });
    }

    handleDefinitionChange(index, e) {
        const text = toUpper(e.target.value);
        this.updateSelected(cell => {
            cell.definitions[index].text = text;
        });
    }

    handleDefinitionPositionChange(index, e) {
        const position = e.target.value;
        this.updateSelected(cell => {
            cell.definitions[index].position = position;
        });
    }

    handleDefinitionDirectionChange(index, e) {
        const direction = e.target.value;
        this.updateSelected(cell => {
            cell.definitions[index].direction = direction;
        });
    }

    addDefinition() {
        this.updateSelected(cell => {
            cell.definitions = (cell.definitions || []).concat([{ text: "", position: "r", direction: "r" }]);
        });
    }

    removeDefinition(index) {
        this.updateSelected(cell => {
            cell.definitions.splice(index, 1);
            if (cell.definitions.length === 0) {
                cell.definitions.push({ text: "", position: "r", direction: "r" });
            }
        });
    }

    resizeGrid(deltaRows, deltaCols) {
        this.setState(state => {
            const rows = Math.max(1, Math.min(30, state.rows + deltaRows));
            const cols = Math.max(1, Math.min(30, state.cols + deltaCols));
            const grid = Array.from({ length: rows }, (_, row) =>
                Array.from({ length: cols }, (_, col) =>
                    state.grid[row] && state.grid[row][col] ?
                        state.grid[row][col] :
                        { type: "letter", letter: "", borders: [] }
                )
            );

            return {
                grid: grid,
                rows: rows,
                cols: cols,
                selected: {
                    row: Math.min(state.selected.row, rows - 1),
                    col: Math.min(state.selected.col, cols - 1)
                },
                exported: ""
            };
        });
    }

    clearGrid() {
        this.setState(state => ({
            grid: emptyGrid(state.rows, state.cols),
            exported: ""
        }));
    }

    serializeCell(cell) {
        if (cell.type === "definition") {
            const definitions = (cell.definitions || []).filter(def => def.text.trim());
            if (definitions.length === 0) {
                return "#";
            }

            return "#" + definitions.map(def =>
                toUpper(def.text.trim()) + "\u00A4" + def.position + def.direction
            ).join("|");
        }

        const borders = (cell.borders || []).join("");
        return (cell.letter || "") + (borders ? "\u00A4" + borders : "");
    }

    serializeGrid() {
        const grid = this.state.grid.map(row => row.map(cell => this.serializeCell(cell)));
        const output = "[\n" + grid.map(row =>
            "    [ " + row.map(cell => JSON.stringify(cell)).join(", ") + " ]"
        ).join(",\n") + "\n]";

        this.setState({ exported: output });
    }

    copyOutput() {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(this.state.exported);
        }
    }

    renderCell(cell, row, col) {
        const selected = this.state.selected.row === row && this.state.selected.col === col;
        let className = "editor-cell " + (cell.type === "definition" ? "editor-definition" : "editor-letter");
        if (selected) {
            className += " editor-selected";
        }

        if (cell.type === "letter" && cell.borders) {
            cell.borders.map(border =>
                className += " editor-border-" + border
            );
        }

        let content = null;
        if (cell.type === "definition") {
            const definitions = (cell.definitions || []).filter(def => def.text);
            content = definitions.length ?
                definitions.map((definition, index) =>
                    <span className={"editor-def-text editor-def-text-" + definitions.length +
                                     (index + 1 === definitions.length ? " editor-def-last" : "")}
                          key={index}>
                        <span>{definition.text}</span>
                        <span className={"editor-def-arrow editor-def-arrow-" + definition.position}>
                            {ARROWS[definition.direction]}
                        </span>
                    </span>
                ) :
                <span className="editor-def-empty">Tabadut</span>;
        } else {
            content = cell.letter || "";
        }

        return (
            <button type="button"
                    className={className}
                    key={col}
                    onClick={() => this.handleCellClick(row, col)}
                    title={"Taxxamt " + (row + 1) + ":" + (col + 1)}>
                {content}
            </button>
        );
    }

    renderSelectedEditor() {
        const cell = this.selectedCell();

        return (
            <div className="editor-properties">
                <h3>Taxxamt {this.state.selected.row + 1}:{this.state.selected.col + 1}</h3>
                <div className="editor-type">
                    <button type="button"
                            className={cell.type === "letter" ? "active" : ""}
                            onClick={() => this.setCellType("letter")}>D asekkil</button>
                    <button type="button"
                            className={cell.type === "definition" ? "active" : ""}
                            onClick={() => this.setCellType("definition")}>D tabadut</button>
                </div>

                {cell.type === "letter" ?
                    <div className="editor-letter-properties">
                        <label>
                            Asekkil
                            <input type="text"
                                   value={cell.letter || ""}
                                   onChange={this.handleLetterChange}
                                   maxLength="1"
                                   autoComplete="off" />
                        </label>
                        <fieldset>
                            <legend>Tilist</legend>
                            {Object.keys(borderLabel).map(border =>
                                <label key={border}>
                                    <input type="checkbox"
                                           checked={(cell.borders || []).includes(border)}
                                           disabled={!this.canSetBorder(border)}
                                           onChange={() => this.handleBorderChange(border)} />
                                    {borderLabel[border]}
                                </label>
                            )}
                        </fieldset>
                    </div> :
                    <div className="editor-definitions">
                        {(cell.definitions || []).map((definition, index) =>
                            <div className="editor-definition-row" key={index}>
                                <input type="text"
                                       value={definition.text}
                                       onChange={e => this.handleDefinitionChange(index, e)}
                                       placeholder="Tabadut" />
                                <select value={definition.position}
                                        onChange={e => this.handleDefinitionPositionChange(index, e)}
                                        title="Amkan n uneccab">
                                    {Object.keys(arrowLabel).map(position =>
                                        <option value={position} key={position}>{borderLabel[position]}</option>
                                    )}
                                </select>
                                <select value={definition.direction}
                                        onChange={e => this.handleDefinitionDirectionChange(index, e)}
                                        title="Awehhi n uneccab">
                                    {Object.keys(ARROWS).map(direction =>
                                        <option value={direction} key={direction}>{ARROWS[direction]} {arrowLabel[direction]}</option>
                                    )}
                                </select>
                                <button type="button"
                                        onClick={() => this.removeDefinition(index)}
                                        title="Kkes tabadut">-</button>
                            </div>
                        )}
                        <button type="button" onClick={() => this.addDefinition()} title="Rnu tabadut">+</button>
                    </div>
                }
            </div>
        );
    }

    render() {
        return (
            <div className="grid-editor">
                <div className="editor-toolbar">
                    <button type="button" onClick={() => this.resizeGrid(1, 0)}>Rnu azarig</button>
                    <button type="button" onClick={() => this.resizeGrid(-1, 0)}>Kkes azarig</button>
                    <button type="button" onClick={() => this.resizeGrid(0, 1)}>Rnu tigejdit</button>
                    <button type="button" onClick={() => this.resizeGrid(0, -1)}>Kkes tigejdit</button>
                    <button type="button" onClick={() => this.clearGrid()}>Sfeḍ kullec</button>
                    <button type="button" className="editor-export" onClick={() => this.serializeGrid()}>Sirew</button>
                    <span>{this.state.rows} x {this.state.cols}</span>
                </div>

                <div className="editor-workspace">
                    <div className="editor-sidebar">
                        {this.renderSelectedEditor()}
                        {this.state.exported &&
                            <div className="editor-output">
                                <label htmlFor="grid-output">Tifrat n DATA.js</label>
                                <textarea id="grid-output" value={this.state.exported} readOnly />
                                <button type="button" onClick={() => this.copyOutput()}>Nɣel</button>
                            </div>
                        }
                    </div>
                    <div className="editor-grid"
                         style={{ gridTemplateColumns: "repeat(" + this.state.cols + ", 54px)" }}>
                        {this.state.grid.map((row, rowIndex) =>
                            row.map((cell, colIndex) => this.renderCell(cell, rowIndex, colIndex))
                        )}
                    </div>
                </div>
            </div>
        );
    }
}
