import { useState } from "react";
import { useLocation } from "react-router";

export const PlayerScreen = () => {
    const { state } = useLocation();
    const [player, _setPlayer] = useState<{ name: string, number: number }>(state.player)
    const [stats, _setStat] = useState<[{ opponent: string, scorers: [{ assist: number, goal: number, opponentScore: boolean }] }]>(state.stats);

    return (
        <div
            className='player-stats-container'
        >
            <div
                className="card playercard"
            >
                <span className="number">{player.number}</span>
                <span>{player.name}</span>
            </div>
            {stats.filter(s => s.scorers.find(s2 => s2.assist === player.number || s2.goal === player.number)).map((s, index) => (
                <table
                    key={index}
                    className="score-table-container"
                >
                    <thead>
                        <tr>
                            <th colSpan={4}>{s.opponent}</th>
                        </tr>
                        <tr>
                            <th>Állás</th>
                            <th>Assziszt</th>
                            <th>Pont</th>
                        </tr>
                    </thead>
                    <tbody>
                        {s.scorers.map((s2, index2) => (s2.assist === player.number || s2.goal === player.number) && (
                            <tr
                                key={index2}
                            >
                                <td>
                                    {s.scorers.filter((sc, index1) => !sc.opponentScore && index2 >= index1).length}
                                    :
                                    {s.scorers.filter((sc, index1) => sc.opponentScore && index2 >= index1).length}
                                </td>
                                {s2.assist === s2.goal ?
                                    <td colSpan={2}>
                                        <div className="callahan">
                                            CALLAHAN
                                        </div>
                                    </td>
                                    :
                                    <>
                                        <td>
                                            <div className={`${player.number === s2.assist ? 'number' : ''}`}>
                                                {s2.assist}
                                            </div>
                                        </td>
                                        <td>
                                            <div className={`${player.number === s2.goal ? 'number' : ''}`}>
                                                {s2.goal}
                                            </div>
                                        </td>
                                    </>
                                }
                            </tr>
                        ))}
                    </tbody>
                </table>
            ))}


        </div>
    )
}
