import { useEffect, useState } from "react";

interface Point {
    x: number;
    y: number;
}

export default function App() {

    const [pointsData, setPointsData] = useState<Point[]>([{
        x: 100,
        y: 100
    }, {
        x: 200,
        y: 100
    }, {
        x: 200,
        y: 200
    }, {
        x: 100,
        y: 200
    }])

    useEffect(() => {

    }, [])

    return (
        <div>
            Hello voronoid
            <svg></svg>
        </div>
    )
}