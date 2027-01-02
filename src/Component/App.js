/**
 * This file is part of Kabyle Arrow Words Game. See COPYING.md for license details.
 *
 * @author    Nabil S. <nabil509 at gmail dot com>
 * @copyright nabil509
 * @license   http://www.gnu.org/licenses/gpl.html GNU General Public License (GPL v3)
 */
import React from "react";
import Grid, { GridSatuses } from "./Grid";
import Chrono from "./Chrono";
import Dialog from "./Dialog";

import { formatUserTime } from "../tools";
import Events from "../events";
import { get, t } from "../lang";

class App extends React.Component {
    constructor(props) {
        super(props);

        this.state = {
            showHelp: false,
            confirmReset: false,
            confirmSolve: false,
            showResult: false,
            status: GridSatuses.initial,
            current: this.props.index
        };

        this.handleResize = () => this.setState({
            windowHeight: window.innerHeight,
            windowWidth: window.innerWidth
        });

        this.gridElement = React.createRef();
        this.chronoElement = React.createRef();

        this.handleCheckClick = this.handleCheckClick.bind(this);
        this.handleSolveClick = this.handleSolveClick.bind(this);
        this.handleResetClick = this.handleResetClick.bind(this);
        this.startPlaying = this.startPlaying.bind(this);

        this.handleHeaderMoveClick = this.handleHeaderMoveClick.bind(this);
    }

    handleCheckClick() {
        if (this.gridElement.current.check()) {
            this.setState({ status: GridSatuses.solved });
            this.chronoElement.current.stop();
        }

        this.setState({ showResult: true });
    }

    handleSolveClick() {
        this.gridElement.current.solve();
        this.chronoElement.current.stop();

        this.setState({ confirmSolve: false, status: GridSatuses.solved });
    }

    handleResetClick() {
        this.gridElement.current.reset();

        if (this.gridElement.current.state.status === GridSatuses.solved) {
            this.chronoElement.current.reset();
        }

        this.setState({ confirmReset: false, status: GridSatuses.initial });
    }

    startPlaying() {
        this.setState({ status: GridSatuses.playing });
    }

    handleHeaderMoveClick(index) {
        if (this.state.current === index) {
            return;
        }

        this.setState({ current: index, status: GridSatuses.initial });
        this.chronoElement.current.reset();
    }

    componentDidMount() {
        this.handleResize();
        window.addEventListener('resize', this.handleResize);

        Events.listen('move', 'header', this.handleHeaderMoveClick);
    }

    componentWillUnmount() {
        window.removeEventListener('resize', this.handleResize);

        Events.unlisten('move', 'header');
    }

    render() {
        const helpButtons = [{
            label: t('app.close'),
            iconCls: 'cross',
            handler: () => this.setState({ showHelp: false })
        }];

        const checkButtons = [{
            label: t('app.close'),
            iconCls: 'cross',
            handler: () => this.setState({ showResult: false })
        }];

        const solveButtons = [{
            label: t('app.yes'),
            iconCls: 'tick',
            handler: this.handleSolveClick
        }, {
            label: t('app.no'),
            iconCls: 'cross',
            handler: () => this.setState({ confirmSolve: false })
        }];

        const resetButtons = [{
            label: t('app.yes'),
            iconCls: 'tick',
            handler: this.handleResetClick
        }, {
            label: t('app.no'),
            iconCls: 'cross',
            handler: () => this.setState({ confirmReset: false })
        }];

        return (
            <div className="app">
                <div className="actions">
                    <button className="general" onClick={ () => this.setState({ showHelp: true }) }>
                        <span className="icon help">{t('app.help')}</span>
                    </button>
                    <Dialog show={this.state.showHelp}
                            title={t('app.help')}
                            buttons={helpButtons}
                            onClose={ () => this.setState({ showHelp: false }) }>
                        <p>{t('app.helpIntro')}</p>
                        <ul>
                            {get('app.helpSteps').map((step, index) => <li key={index}>{step}</li>)}
                        </ul>
                        <p>
                            {t('app.helpFooterBefore')}
                            <a href="https://github.com/nabil509/kab-arrow-words/issues" target="_blank" rel="noopener noreferrer">
                                {t('app.helpFooterLink')}
                            </a>
                            {t('app.helpFooterAfter')}
                        </p>
                    </Dialog>

                    <Chrono ref={this.chronoElement} />

                    <button className="general"
                            onClick={this.handleCheckClick}
                            disabled={this.state.status === GridSatuses.solved}>
                        <span className="icon tick">{t('app.check')}</span>
                    </button>
                    <Dialog style={{ width: 400 }}
                            show={this.state.showResult}
                            title={t('app.checkDialogTitle')}
                            buttons={checkButtons}
                            onClose={ () => this.setState({ showResult: false }) }>
                        <p>
                            {
                                this.state.status === GridSatuses.solved ?
                                t('app.checkSuccess', { time: formatUserTime(this.chronoElement.current.state.time) }) :
                                t('app.checkFailed')
                            }
                        </p>
                    </Dialog>

                    <button className="general"
                            onClick={ () => this.setState({ confirmSolve: true }) }
                            disabled={this.state.status === GridSatuses.solved}>
                        <span className="icon wand">{t('app.solve')}</span>
                    </button>
                    <Dialog style={{ width: 400 }}
                            show={this.state.confirmSolve}
                            title={t('app.solveDialogTitle')}
                            buttons={solveButtons}
                            onClose={() => this.setState({ confirmSolve: false })}>
                        {t('app.solveConfirmation')}
                    </Dialog>

                    <button className="general"
                            onClick={() => this.setState({ confirmReset: true })}
                            disabled={this.state.status === GridSatuses.initial}>
                        <span className="icon arrow-undo">{t('app.reset')}</span>
                    </button>

                    <Dialog style={{ width: 400 }}
                            show={this.state.confirmReset}
                            title={t('app.resetDialogTitle')}
                            buttons={resetButtons}
                            onClose={() => this.setState({ confirmReset: false })}>
                        {t('app.resetConfirmation')}
                    </Dialog>
                </div>

                <Grid data={this.props.data[this.state.current]}
                      status={GridSatuses.initial}
                      ref={this.gridElement}
                      onStartPlaying={this.startPlaying} />
            </div>
        );
    }
}

export default App;
