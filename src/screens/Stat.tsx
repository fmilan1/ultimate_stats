import { useContext, useEffect, useState } from "react";
import { useLocation, useSearchParams } from "react-router"
import { type Stat, type Player } from "./Team";
import { doc, getDoc, onSnapshot, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import { type Team, UserContext } from "../components/UserContext";
import DOM from '../assets/DOM.svg?react';
import DOW from '../assets/DOW.svg?react';

export const StatScreen = () => {

    const userContext = useContext(UserContext);

    const { state } = useLocation();


    const [players, setPlayers] = useState<Player[]>(state?.players?.sort((a: Player, b: Player) => a.number - b.number) ?? []);

    const [goal, setGoal] = useState(-1);
    const [assist, setAssist] = useState(-1);
    const [opponentScored, setOpponentScored] = useState(false);

    const [stat, setStat] = useState<Stat>(state?.stat ?? null);
    const [team, setTeam] = useState<Team>(state?.team ?? null);

    const [showTable, setShowTable] = useState(false);

    const [searchParams, _setSearchParams] = useSearchParams();

    useEffect(() => {
        if (userContext?.user?.uid) {
            async function fetch() {
                const teamID = searchParams.get('teamID')
                const competitionID = searchParams.get('competitionID');
                if (userContext?.user && teamID && competitionID) {
                    const teamSnap = await getDoc(doc(db, 'teams', teamID));
                    setTeam({
                        id: teamSnap.id,
                        name: teamSnap.get('name'),
                    });

                    const competitionSnap = await getDoc(doc(db, teamSnap.ref.path, 'competitions', competitionID));
                    setPlayers(competitionSnap.get('players').sort((a: Player, b: Player) => a.name.localeCompare(b.name)));
                }
            }
            if (!state) {
                fetch();
            }

            const unsubscribeDB = onSnapshot(doc(db, 'teams', state?.team?.id ?? searchParams.get('teamID'), 'competitions', state?.competitionId ?? searchParams.get('competitionID'), 'stats', state?.stat?.id ?? searchParams.get('statID')), snapshot => {
                setStat({
                    id: snapshot.id,
                    scorers: snapshot.get('scorers'),
                    ended: snapshot.get('ended'),
                    opponent: snapshot.get('opponent'),
                    isDOWstart: snapshot.get('isDOWstart'),
                    modified: snapshot.get('modified'),
                });
            });

            return () => {
                unsubscribeDB();
            }
        }
    }, []);

    const Table = () => {
        return (
            <table className="score-table">
                {showTable &&
                    <thead>
                        <tr>
                            <th colSpan={4}>{team.name} vs {stat.opponent}</th>
                        </tr>
                    </thead>
                }
                <thead>
                    <tr>
                        <th>Állás</th>
                        <th>Assziszt</th>
                        <th>Pont</th>
                    </tr>
                </thead>
                <tbody>
                    {

                        stat.scorers.map((s, index) => (
                            <tr
                                key={index}
                            >
                                <td>
                                    <span>{stat.scorers.filter((s1, index1) => !s1.opponentScore && index >= index1).length}</span>
                                    :
                                    <span>{stat.scorers.filter((s1, index1) => s1.opponentScore && index >= index1).length}</span>
                                </td>
                                {!s.opponentScore &&
                                    <>
                                        <td>{s.assist === s.goal ? 'C' : s.assist}</td>
                                        <td>{s.goal}</td>
                                    </>
                                }
                                {s.opponentScore &&
                                    <td colSpan={2}>-</td>
                                }
                            </tr>
                        ))

                    }
                </tbody>
            </table>
        );
    }

    return (
        <>
            {showTable &&
                <div
                    className="score-table-container"
                >
                    <div className="row">
                        {!stat.ended &&
                            <button
                                className="danger"
                                onClick={() => {
                                    const competitionID = searchParams.get('competitionID');
                                    if (window.confirm(`Biztosan lezárja a mérkőzést?`) && userContext?.user && competitionID) {
                                        updateDoc(doc(db, 'teams', team.id, 'competitions', competitionID, 'stats', stat.id), {
                                            ended: true,
                                        });
                                        setShowTable(false);
                                    }
                                }}
                            >Mérkőzés lezárása</button>
                        }
                        <button className="close-btn danger"
                            onClick={() => setShowTable(false)}
                        >Bezárás</button>
                    </div>
                    <Table />
                    {(!stat.ended && stat.scorers?.length > 0) &&
                        <button
                            className="danger"
                            onClick={() => {
                                const competitionID = searchParams.get('competitionID');
                                if (userContext?.user?.uid && competitionID) {
                                    let tmp = stat.scorers ?? [];
                                    tmp.pop();
                                    updateDoc(doc(db, 'teams', team.id, 'competitions', competitionID, 'stats', stat.id), {
                                        scorers: tmp,
                                    });
                                }
                            }}
                        >Visszavonás</button>
                    }
                </div>
            }
            {!showTable &&
                <>
                    <div
                        className="stat live-stat"
                        onClick={() => {
                            if (!stat.ended)
                                setShowTable(true);
                        }}
                    >
                        <h3>{stat?.opponent}</h3>
                        <div
                            className="score"
                        >
                            <div>
                                <span>{stat?.scorers?.filter(sc => !sc.opponentScore).length ?? 0}</span>
                                <span>:</span>
                                <span>{stat?.scorers?.filter(sc => sc.opponentScore).length ?? 0}</span>
                            </div>
                            {(!stat?.ended && stat?.isDOWstart !== undefined) &&
                                <div className="ratio">
                                    {(stat.scorers.length % 4 === 1 || stat.scorers.length % 4 === 2 ?
                                        stat.isDOWstart ?
                                            <DOM />
                                            :
                                            <DOW />
                                        :
                                        stat.isDOWstart ?
                                            <DOW />
                                            :
                                            <DOM />
                                    )
                                    }
                                </div>
                            }
                        </div>

                    </div>
                    {!stat?.ended &&
                        <>
                            <div className="stat-playercard-container-wrapper">
                                <div
                                    className="playercard-container stat-playercard-container"
                                >
                                    {players.map((p, index) => (
                                        <div key={index}
                                            className={`card playercard stat-playercard ${p.number === assist || p.number === goal ? 'selected' : ''}`}
                                            onClick={() => {
                                                setOpponentScored(false);
                                                if (assist === -1) {
                                                    setAssist(p.number);
                                                } else if (goal === -1 || (assist === p.number && goal !== assist)) {
                                                    setGoal(p.number);
                                                } else {
                                                    setGoal(-1);
                                                    setAssist(p.number);
                                                }
                                            }}
                                        >
                                            <span className="number">{p.number}</span>
                                            <span>{p.name}</span>
                                            {(p.number === assist || p.number === goal) &&
                                                <div
                                                    className="scoreType"
                                                >{assist === goal && assist === p.number ? 'CALLAHAN' : p.number === assist ? 'ASSZISZT' : p.number === goal ? 'PONT' : ''}</div>
                                            }
                                        </div>
                                    ))}
                                    <span
                                        className={`card opponent-scored ${opponentScored ? 'selected' : ''}`}
                                        onClick={() => {
                                            setAssist(-1);
                                            setGoal(-1);
                                            setOpponentScored(true);
                                        }}
                                        style={{
                                            backgroundColor: opponentScored ? 'aqua' : '',
                                        }}
                                    >
                                        Ellenfél szerzett pontot :((
                                    </span>
                                </div>
                            </div>
                            {(assist !== -1 || opponentScored) &&
                                <div
                                    className="confirm-btns-container"
                                >
                                    {(goal !== -1 || opponentScored) &&
                                        <button
                                            className="ok-btn"
                                            onClick={() => {
                                                const competitionID = searchParams.get('competitionID');
                                                if (userContext?.user?.uid && competitionID) {
                                                    let tmp = stat.scorers ?? [];
                                                    tmp.push({
                                                        opponentScore: opponentScored,
                                                        assist,
                                                        goal,
                                                    });
                                                    updateDoc(doc(db, 'teams', team.id, 'competitions', competitionID, 'stats', stat.id), {
                                                        scorers: tmp,
                                                        modified: Date.now(),
                                                    });
                                                    setGoal(-1);
                                                    setAssist(-1);
                                                    setOpponentScored(false);
                                                }
                                            }}
                                        >
                                            Mentés
                                        </button>
                                    }
                                    {(assist !== -1 || opponentScored) &&
                                        <button
                                            className="cancel-btn"
                                            onClick={() => {
                                                setGoal(-1);
                                                setAssist(-1);
                                                setOpponentScored(false);
                                            }}
                                        >
                                            Mégse
                                        </button>
                                    }
                                </div>
                            }
                        </>
                    }
                    {stat?.ended &&
                        <>
                            <h1 className="status-label">A mérkőzés lezárult</h1>
                            <div className="score-table-container">
                                <Table />
                            </div>
                        </>
                    }
                </>
            }
        </>
    )
}
