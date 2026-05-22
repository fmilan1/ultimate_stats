import { arrayRemove, arrayUnion, collection, deleteDoc, doc, onSnapshot, setDoc, updateDoc } from "firebase/firestore";
import { useContext, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router"
import { db } from "../firebase";
import { type Team, UserContext } from "../components/UserContext";
import { uid } from "uid";
import DOM from '../assets/DOM.svg?react';
import DOW from '../assets/DOW.svg?react';
import { LoadingScreen } from "./Loading";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faShareNodes, faTrash, faXmark } from "@fortawesome/free-solid-svg-icons";

interface Competition {
    id: string,
    name: string,
    players: Player[],
}

export interface Player {
    name: string,
    number: number,
}

export interface Stat {
    id: string,
    modified: number,
    ended: boolean,
    opponent: string,
    scorers: { opponentScore: boolean, goal: number, assist: number }[],
    isDOWstart?: boolean,
}

export const TeamScreen = () => {
    const navigate = useNavigate();

    const userContext = useContext(UserContext);

    const { state } = useLocation();

    const [team, _setTeam] = useState<Team>(state?.team ?? null)
    const [competitions, setCompetitions] = useState<Competition[]>([]);
    const [selectedCompetitionIdx, setSelectedCompetitionIdx] = useState<number>();

    const [addNewPlayer, setAddNewPlayer] = useState(false);
    const [addNewStat, setAddNewStat] = useState(false);

    const [newCompetitionName, setNewCompetitionName] = useState('');

    const [newNumber, setNewNumber] = useState<number>();
    const [newPlayerName, setNewPlayerName] = useState('');
    const [newStatName, setNewStatName] = useState('');

    const [doGender, setDoGender] = useState(false);
    const [selectedDOW, setSelectedDow] = useState(true);

    const newNumberRef = useRef<HTMLInputElement | null>(null);
    const newNameRef = useRef<HTMLInputElement | null>(null);

    const [stats, setStats] = useState<Stat[]>([]);

    const [goalsDic, setGoalsDic] = useState<Record<number, number>>({});
    const [assistsDic, setAssistsDic] = useState<Record<number, number>>({});

    const [searchParams, _setSearchParams] = useSearchParams();

    const [showShareCard, setShowShareCard] = useState(false);
    const shareInputRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
        const teamID = searchParams.get('id');

        if (userContext?.user?.uid) {
            const unsubscribeCompetitions = onSnapshot(collection(db, 'teams', team?.id ?? teamID, 'competitions'), snapshot => {
                setCompetitions(snapshot.docs.map(c => ({
                    id: c.id,
                    name: c.get('name'),
                    players: c.get('players'),
                })).sort((a, b) => a.name.localeCompare(b.name)));
            });

            return () => {
                unsubscribeCompetitions();
            }
        }

    }, [userContext?.user]);

    useEffect(() => {
        if (addNewPlayer) {
            newNumberRef.current?.select();
        }
    }, [addNewPlayer]);

    useEffect(() => {
        if (selectedCompetitionIdx !== undefined) {
            sessionStorage.setItem('selectedCompetitionIdx', selectedCompetitionIdx.toString());
        }

        if (userContext?.user?.uid && competitions.length > 0 && selectedCompetitionIdx !== -1 && selectedCompetitionIdx !== undefined) {
            const unsubscribeStats = onSnapshot(collection(db, 'teams', team.id, 'competitions', competitions[selectedCompetitionIdx]?.id, 'stats'), snapshot => {
                setStats(snapshot.docs.map(s => ({
                    id: s.id,
                    opponent: s.get('opponent'),
                    scorers: s.get('scorers'),
                    ended: s.get('ended'),
                    isDOWstart: s.get('isDOWstart'),
                    modified: s.get('modified'),
                })));
            });
            return () => {
                unsubscribeStats();
            }
        }
    }, [selectedCompetitionIdx, competitions]);

    useEffect(() => {

        let gD: Record<number, number> = {};
        let aD: Record<number, number> = {};
        stats.forEach(s => {
            s.scorers?.filter(sc => !sc.opponentScore).forEach(sc => {
                if (!gD[sc.goal]) {
                    gD[sc.goal] = 1;
                }
                else {
                    gD[sc.goal]++;
                }

                if (sc.assist !== sc.goal) { // Callahan
                    if (!aD[sc.assist]) {
                        aD[sc.assist] = 1;
                    }
                    else {
                        aD[sc.assist]++;
                    }
                }
            });
        });
        setGoalsDic(gD);
        setAssistsDic(aD);
    }, [stats]);

    useEffect(() => {
        if (newCompetitionName) {
            setSelectedCompetitionIdx(competitions.findIndex(c => c.name === newCompetitionName) ?? -1);
            setNewCompetitionName('');
        }

        if (competitions.length === 0) {
        }
    }, [competitions]);

    useEffect(() => {
        setSelectedCompetitionIdx(parseInt(sessionStorage.getItem('selectedCompetitionIdx') ?? '-1'));
    }, []);

    if (!team) return <LoadingScreen />;

    return (
        <div
            className="maincontainer"
        >
            <h1>
                {team?.name}
            </h1>
            <div className="row">
                <div
                    className='competition-select-container'
                >
                    <span>Verseny:</span>
                    <select
                        onChange={(e) => {
                            setSelectedCompetitionIdx(parseInt(e.target.value));
                            setAddNewPlayer(false);
                        }}
                        value={selectedCompetitionIdx}
                    >
                        <option value={'-1'}>+ Új verseny</option>
                        {competitions.map((c, index) => (
                            <option key={index} value={index}>{c.name}</option>
                        ))}
                    </select>
                    {selectedCompetitionIdx !== undefined && selectedCompetitionIdx !== -1 &&
                        <>
                            <button
                                className="danger"
                                onClick={() => {
                                    if (window.confirm(`Biztosan törölni szeretné a(z) ${competitions[selectedCompetitionIdx].name} versenyt?`)) {
                                        deleteDoc(doc(db, 'teams', team.id, 'competitions', competitions[selectedCompetitionIdx]?.id));
                                        setSelectedCompetitionIdx(-1);
                                    }
                                }}
                            >Törlés</button>
                            <div
                                className={`icon ${showShareCard ? 'selected' : ''}`}
                                onClick={() => setShowShareCard(!showShareCard)}
                            >
                                <FontAwesomeIcon
                                    icon={faShareNodes}
                                />
                            </div>
                            {showShareCard &&
                                <div className="card share">
                                    <input
                                        ref={shareInputRef}
                                        onClick={() => shareInputRef.current?.select()}
                                        readOnly
                                        value={`${window.location.origin}/live?teamID=${team.id}&competitionID=${competitions[selectedCompetitionIdx].id}`}
                                    />
                                    <button onClick={() => {
                                        navigator.clipboard.writeText(`${window.location.origin}/live?teamID=${team.id}&competitionID=${competitions[selectedCompetitionIdx].id}`);
                                        setShowShareCard(false);
                                    }}>Másolás</button>
                                </div>
                            }
                        </>
                    }
                </div>
            </div>

            {selectedCompetitionIdx === -1 &&
                <form
                    className="new-team-form-container"
                    onSubmit={(e) => {
                        e.preventDefault();
                        if (userContext?.user?.uid) {
                            const compUID = uid();
                            const newCompDoc = doc(db, 'teams', team.id, 'competitions', compUID);
                            let newComp = {
                                id: compUID,
                                name: newCompetitionName,
                            };
                            let tmp = [...competitions, newComp];
                            tmp.sort((a, b) => a.name.localeCompare(b.name));
                            setDoc(newCompDoc, newComp);
                        }
                    }}
                >
                    <input
                        onChange={(e) => setNewCompetitionName(e.target.value)}
                        value={newCompetitionName}
                    />
                    <button type="submit"
                        disabled={!newCompetitionName}
                    >Felvétel</button>
                </form>
            }

            {selectedCompetitionIdx !== -1 &&
                <>

                    <div
                        className="new-player-container"
                    >
                        <h1>Játékosok</h1>
                        <button
                            onClick={() => {
                                setAddNewPlayer(!addNewPlayer);
                            }}
                        >{!addNewPlayer ? 'Szerkesztés' : 'Mégse'}</button>
                        {addNewPlayer &&
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    if (userContext?.user?.uid && selectedCompetitionIdx !== undefined) {
                                        updateDoc(doc(db, 'teams', team.id, 'competitions', competitions[selectedCompetitionIdx]?.id), {
                                            players: arrayUnion({ number: newNumber, name: newPlayerName }),
                                        });
                                    }
                                    setNewPlayerName('')
                                    setNewNumber(undefined);
                                    newNumberRef.current?.select();
                                }}
                            >
                                <input
                                    ref={newNumberRef}
                                    type="number"
                                    inputMode="numeric"
                                    min={0}
                                    max={99}
                                    value={newNumber ?? ''}
                                    placeholder="37"
                                    onChange={(e) => setNewNumber(parseInt(e.target.value))}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault();
                                            newNameRef.current?.select();
                                        }
                                    }}
                                />
                                <input
                                    ref={newNameRef}
                                    value={newPlayerName}
                                    placeholder="Játékos neve"
                                    onChange={(e) => setNewPlayerName(e.target.value)}
                                />
                                <button
                                    disabled={(competitions[selectedCompetitionIdx!]?.players?.find(p => p.number === newNumber)) ? true : false || !newNumber || newPlayerName === ''}
                                    type="submit">Hozzáadás</button>
                            </form>
                        }
                    </div>
                </>
            }
            <div
                className="playercard-container"
            >
                {competitions[selectedCompetitionIdx!]?.players?.sort((a, b) => a.number - b.number)?.map((p, index) => (
                    <div
                        className={`card playercard ${addNewPlayer ? 'delete' : ''}`}
                        key={index}
                        onClick={() => {
                            if (!addNewPlayer) {
                                navigate('/player', { state: { player: p, stats } });
                            }
                        }}
                    >
                        <span className="number">{p.number}</span>
                        <span>{p.name}</span>
                        {addNewPlayer &&
                            <button
                                onClick={() => {
                                    if (window.confirm(`Biztosan törölni szeretné #${p.number} ${p.name} játékost?`) && addNewPlayer && userContext?.user?.uid) {
                                        updateDoc(doc(db, 'teams', team.id, 'competitions', competitions[selectedCompetitionIdx!]?.id ?? '-1'), {
                                            players: arrayRemove({ number: p.number, name: p.name })
                                        });
                                    }
                                }}
                            >Törlés</button>
                        }
                    </div>
                ))}
            </div>
            {selectedCompetitionIdx !== -1 &&
                <>
                    <div
                        className="stat-container-wrapper"
                    >
                        <h1>Jegyzőkönyvek</h1>
                        <button onClick={() => setAddNewStat(!addNewStat)}>{!addNewStat ? 'Szerkesztés' : 'Mégse'}</button>
                    </div>
                    {addNewStat &&
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                if (userContext?.user?.uid) {
                                    const newUID = uid();
                                    let newObj: Stat = {
                                        id: newUID,
                                        opponent: newStatName,
                                        scorers: [],
                                        modified: Date.now(),
                                        ended: false,
                                    };
                                    if (doGender) {
                                        newObj['isDOWstart'] = selectedDOW ? true : false;
                                    }
                                    setDoc(doc(db, 'teams', team.id, 'competitions', competitions[selectedCompetitionIdx!]?.id, 'stats', newUID), newObj);
                                    navigate(`/stat?teamID=${team.id}&competitionID=${competitions[selectedCompetitionIdx!]?.id}&statID=${newUID}`, { state: { stat: newObj, team: team, competitionId: competitions[selectedCompetitionIdx!]?.id, players: competitions[selectedCompetitionIdx!]?.players } })
                                }
                            }}
                            className="new-stat-container">
                            <div className="gender-icon-container">
                                <h3>Gender követése</h3>
                                <div
                                    className={`gender-icon no ${!doGender ? 'selected' : ''}`}
                                    onClick={() => setDoGender(false)}
                                >
                                    <FontAwesomeIcon
                                        icon={faXmark}
                                    />
                                </div>
                                <div
                                    className={`gender-icon dow ${doGender && selectedDOW ? 'selected' : ''}`}
                                    onClick={() => {
                                        setDoGender(true);
                                        setSelectedDow(true);
                                    }}
                                >
                                    <DOW
                                    />
                                </div>
                                <div
                                    className={`gender-icon dom ${doGender && !selectedDOW ? 'selected' : ''}`}
                                    onClick={() => {
                                        setDoGender(true);
                                        setSelectedDow(false);
                                    }}
                                >
                                    <DOM
                                    />
                                </div>
                            </div>
                            <input
                                value={newStatName}
                                onChange={(e) => setNewStatName(e.target.value)}
                                placeholder="Ellenfél neve"
                            />
                            <button
                                type="submit"
                            >
                                Indítás
                            </button>
                        </form>
                    }
                    <div
                        className="stat-container"
                    >
                        {stats.sort((a, b) => {
                            if (a.ended !== b.ended) return (a.ended ? 1 : 0) - (b.ended ? 1 : 0);

                            return b.modified - a.modified;
                        }).map((s, index) => (
                            <div key={index}
                                onClick={() => {
                                    navigate(`/stat?teamID=${team.id}&competitionID=${competitions[selectedCompetitionIdx!]?.id}&statID=${s.id}`, { state: { stat: s, team: team, competitionId: competitions[selectedCompetitionIdx!]?.id, players: competitions[selectedCompetitionIdx!]?.players } })
                                }}
                                className={`stat ${s.ended ? 'ended' : ''}`}
                            >
                                <div className="row">
                                    <h3>
                                        {s.opponent}
                                        {addNewStat &&
                                            <div className="icon"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    if (window.confirm(`Biztosan törölni szeretné a(z) ${s.opponent} jegyzőkönyvet?`) && selectedCompetitionIdx !== undefined) {
                                                        deleteDoc(doc(db, 'teams', team.id, 'competitions', competitions[selectedCompetitionIdx].id, 'stats', s.id));
                                                    }
                                                }}
                                            >
                                                <FontAwesomeIcon
                                                    icon={faTrash}
                                                />
                                            </div>
                                        }
                                    </h3>
                                </div>
                                <div
                                    className="score"
                                >
                                    <span>{s.scorers?.filter(sc => !sc.opponentScore).length}</span>
                                    <span>:</span>
                                    <span>{s.scorers?.filter(sc => sc.opponentScore).length}</span>
                                </div>
                                <div>{s.ended ? 'Lezárult' : 'Élő'}</div>
                            </div>
                        ))}
                    </div>
                    {competitions[selectedCompetitionIdx!]?.players &&
                        <>
                            <h1>Kanadai táblázat</h1>
                            <div
                                className="table-container"
                            >
                                <table>
                                    <thead>
                                        <tr>
                                            <th>#</th>
                                            <th>Név</th>
                                            <th>A</th>
                                            <th>P</th>
                                            <th>Ö</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {competitions[selectedCompetitionIdx!]?.players?.sort((a, b) => (((assistsDic[b.number] ?? 0) + (goalsDic[b.number] ?? 0)) - ((assistsDic[a.number] ?? 0) + (goalsDic[a.number] ?? 0)))).map((p, index) => (
                                            <tr key={index}
                                                onClick={() => {
                                                    navigate('/player', { state: { player: p, stats } });
                                                }}
                                            >
                                                <td>{p.number}</td>
                                                <td>{p.name}</td>
                                                <td>{assistsDic[p.number] ?? 0}</td>
                                                <td>{goalsDic[p.number] ?? 0}</td>
                                                <td>{(assistsDic[p.number] ?? 0) + (goalsDic[p.number] ?? 0)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    }
                </>
            }
        </div >
    )
}
