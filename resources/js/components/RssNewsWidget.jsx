import useFetchInterval from "@/components/useFetchInterval.js";

//TODO: think about the limit in the adapter
//TODO:Záloha layoutu v localStorage.
export default function RssNewsWidget() {

    const {data, loading, error} = useFetchInterval("/api/sources/news", 1000*60*15);
    console.log(data);

    if (loading) {
        return ( <div>LOADING</div> );
    }

    if (error && data === null) {
        console.log("NEWS ERROR:", error);
        return ( <div>ERROR: {error.message}</div> );
    }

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
}
