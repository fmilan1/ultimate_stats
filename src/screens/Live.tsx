import { collection, doc, getDoc, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router"
import { db } from "../firebase";
import { type Stat } from "./Team";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowUpLong } from "@fortawesome/free-solid-svg-icons";

export const LiveScreen = () => {

    const [searchParams, setSearchParams] = useSearchParams();
    const teamID = searchParams.get('teamID');
    const competitionID = searchParams.get('competitionID');
    const statID = searchParams.get('statID');

    const [teamName, setTeamName] = useState('');
    const [competition, setCompetition] = useState<{ name: string, id: string, players: { number: number, name: string }[] }>();
    const [stats, setStats] = useState<Stat[]>([]);

    useEffect(() => {

        if (teamID && competitionID) {
            const teamDoc = doc(db, 'teams', teamID);
            async function fetchTeam() {
                const teamSnap = await getDoc(teamDoc);
                if (teamSnap.exists()) {
                    setTeamName(teamSnap.get('name'));
                }
            }
            fetchTeam();


            const compDoc = doc(db, teamDoc.path, 'competitions', competitionID);
            const unsubscribeCompetition = onSnapshot(compDoc, snapshot => {
                setCompetition({
                    id: snapshot.id,
                    name: snapshot.get('name'),
                    players: snapshot.get('players'),
                });
            });

            const statsCollection = collection(db, compDoc.path, 'stats');
            const unsubscribeStats = onSnapshot(statsCollection, snapshot => {
                setStats(snapshot.docs.map(d => ({
                    id: d.id,
                    opponent: d.get('opponent'),
                    isDOWstart: d.get('isDOWstart'),
                    ended: d.get('ended'),
                    scorers: d.get('scorers'),
                    modified: d.get('modified'),
                })));
            });

            return () => {
                unsubscribeCompetition();
                unsubscribeStats();
            }
        }
    }, []);

    const GetScores = (props: { stat: Stat | undefined }) => {
        return (
            <div className="score">
                {props.stat?.scorers.filter(s => !s.opponentScore).length}
                :
                {props.stat?.scorers.filter(s => s.opponentScore).length}
            </div>
        );
    }

    if (teamID && competitionID && !statID) {
        return (
            <div className="maincontainer">
                <h1>{teamName}</h1>
                <h3>{competition?.name}</h3>
                <div className="stats">
                    {stats.map((s, index) => (
                        <div key={index} className={`stat ${s.ended ? 'ended' : ''}`}
                            onClick={() => {
                                setSearchParams(sp => {
                                    sp.set('statID', s.id);
                                    return sp;
                                });
                            }}
                        >
                            <h3>{s.opponent}</h3>
                            {<GetScores stat={s} />}
                            <div>{s.ended ? 'Vége' : 'Élő'}</div>
                        </div>
                    ))
                    }
                </div>
            </div >
        );
    }
    else if (teamID && competitionID && statID) {
        return (
            <div className="maincontainer live">
                <div className="stat">
                    <h3>{teamName} vs {stats.find(s => s.id === statID)?.opponent}</h3>
                    <div className="score">
                        <GetScores stat={stats.find(s => s.id === statID)} />
                    </div>
                    <span>{stats.find(s => s.id === statID)?.ended ? 'Vége' : 'Élő'}</span>
                </div>
                <div className="live-cards">
                    {stats.find(s => s.id === statID)?.scorers.reverse().map((sc, index) => (
                        <div key={index} className="row">
                            <div className={`card ${sc.opponentScore ? 'opponent' : ''}`}>
                                {sc.opponentScore ?
                                    'Ellenfél szerzett pontot :(('
                                    :
                                    <>

                                        <div className="card">
                                            <div className="number">{sc.goal}</div>
                                            <div className="playername">{competition?.players.find(p => p.number === sc.goal)?.name}</div>
                                        </div>
                                        {sc.assist !== sc.goal ?
                                            <>
                                                <FontAwesomeIcon
                                                    className="arrow"
                                                    icon={faArrowUpLong}
                                                />
                                                <div className="card">
                                                    <div className="number">{sc.assist}</div>
                                                    <div className="playername">{competition?.players.find(p => p.number === sc.assist)?.name}</div>
                                                </div>
                                            </>
                                            :
                                            'CALLAHAN'
                                        }
                                    </>
                                }
                            </div>
                            <div className="card score">
                                {stats.find(s => s.id === statID)?.scorers.filter((sc1, index1) => !sc1.opponentScore && index1 >= index).length}
                                :
                                {stats.find(s => s.id === statID)?.scorers.filter((sc1, index1) => sc1.opponentScore && index1 >= index).length}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }
}
