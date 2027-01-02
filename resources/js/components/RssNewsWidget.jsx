/* eslint-disable react/prop-types */
import useFetchInterval from "@/components/useFetchInterval.js";

//TODO: think about the limit in the adapter
//TODO:Záloha layoutu v localStorage.
export default function RssNewsWidget({index = 1}) {

    const {data, loading, error} = useFetchInterval("/api/sources/news", 1000*60*15);

    if (loading) {
        return ( <div>LOADING</div> );
    }

    if (error && data === null) {
        return ( <div>ERROR: {error}</div> );
    }

    const item = data?.[index - 1];
    console.log("item",item);
    if (!item) {
        return ( <div>Žádná další aktualita</div> );
    }

    /*
    return (
        <>
            {data?.map((item, index) => (
                <div key={index}>
                    <h3>{item.title}</h3>
                    <div style={{whiteSpace: "pre-line"}}>{item.description}</div>
                </div>
            ))}
        </>
    )
     */
    return (
        <div>
            <h3 className={"news-title"}>{item.title}</h3>
            <div className={"news-body"} style={{whiteSpace: "pre-line"}}>{item.description}</div>
        </div>
    )
}
