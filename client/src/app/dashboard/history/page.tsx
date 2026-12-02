import HistoryHero from "@/components/history/HistoryHero";



export default function HistoryPage() {
    return (
        <div className="ml-14 mt-2 mr-12 mb-10">
            <div>
                <h1 className="header-text">History</h1>
                <p className="subheading-text">Look back at what you actually did</p>
            </div>
            <div>
                <HistoryHero />
            </div>
        </div>
    )
}