import ClockWidget from "@/components/ClockWidget.jsx";
import LunchWidget from "@/components/LunchWidget.jsx";
import TextWidget from "@/components/TextWidget.jsx";
import VideoWidget from "@/components/VideoWidget.jsx";
import BakalariWidget from "@/components/BakalariWidget.jsx";
import RssNewsWidget from "@/components/RssNewsWidget.jsx";

/*
export const widgets = {
    clock: ClockWidget,
    lunch: LunchWidget,
    text: TextWidget,
    video: VideoWidget,
    bakalari: BakalariWidget,
    news: RssNewsWidget
}
*/

export const widgets = {
    clock: {
        label: "Hodiny",
        component: ClockWidget,
        defaultSeconds: 5,
        defaultProps: {}
    },
    lunch: {
        label: "Jídelníček",
        component: LunchWidget,
        defaultSeconds: 10,
        defaultProps: {
            fetchUrl: "/api/sources/icanteen"
        }
    },
    text: {
        label: "Textová zpráva",
        component: TextWidget,
        defaultSeconds: 6,
        defaultProps: {
            text: ""
        }
    },
    video: {
        label: "Video",
        component: VideoWidget,
        defaultSeconds: 15,
        defaultProps: {
            url: ""
        }
    },
    bakalari: {
        label: "Bakalari",
        component: BakalariWidget,
        defaultSeconds: 15,
        defaultProps: {}
    },
    news: {
        label: "News",
        component: RssNewsWidget,
        defaultSeconds: 15,
        defaultProps: {}
    }

};
