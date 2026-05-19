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
            >
                <h1>{player.name}</h1>
                <h1>#{player.number}</h1>
            </div>
            {stats.filter(s => s.scorers.find(s2 => s2.assist === player.number || s2.goal === player.number)).map((s, index) => (
                <table
                    key={index}
                >
                    <thead>
                        <tr>
                            <th colSpan={4}>{s.opponent}</th>
                        </tr>
                        <tr>
                            <th colSpan={2}>Állás</th>
                            <th>Assziszt</th>
                            <th>Pont</th>
                        </tr>
                    </thead>
                    <tbody>
                        {s.scorers.map((s2, index2) => (s2.assist === player.number || s2.goal === player.number) && (
                            <tr
                                key={index2}
                            >
                                <td>{s.scorers.filter((sc, index1) => !sc.opponentScore && index2 >= index1).length}</td>
                                <td>{s.scorers.filter((sc, index1) => sc.opponentScore && index2 >= index1).length}</td>
                                {s2.assist === s2.goal ?
                                    <td colSpan={2} className='highlight'>CALLAHAN</td>
                                    :
                                    <>
                                        <td
                                            className={`${s2.assist === player.number ? 'highlight' : ''} `}
                                        >
                                            #{s2.assist}
                                        </td>
                                        <td
                                            className={`${s2.goal === player.number ? 'highlight' : ''}`}
                                        >
                                            #{s2.goal}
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
