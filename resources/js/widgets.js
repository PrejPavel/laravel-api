import ClockWidget from "@/components/ClockWidget.jsx";
import LunchWidget from "@/components/LunchWidget.jsx";
import TextWidget from "@/components/TextWidget.jsx";
import VideoWidget from "@/components/VideoWidget.jsx";
import BakalariWidget from "@/components/BakalariWidget.jsx";
import RssNewsWidget from "@/components/RssNewsWidget.jsx";

/*
 * fields: klíč = název propu, který dostane komponenta
 *   type:     "text" | "number" | "checkbox" | "select"
 *   label:    popisek ve formuláři
 *   default:  výchozí hodnota
 *   editable: false  -> ve formuláři se nezobrazí, vždy se použije default
 *   disabled: true   -> zobrazí se zašedlé, uložená hodnota zůstane
 *   required, placeholder, min, max -> předají se inputu
 *   options:  [{ value: "a", label: "A" }] (jen pro select, hodnoty jsou texty)
 *
 * disabled: true na celém widgetu -> nejde přidat nový, existující fungují dál
 */
export const widgets = {
    clock: {
        label: "Hodiny",
        component: ClockWidget,
        defaultSeconds: 5,
        fields: {}
    },
    lunch: {
        label: "Jídelníček",
        component: LunchWidget,
        defaultSeconds: 10,
        fields: {
            fetchUrl: { type: "text", label: "URL zdroje", default: "/api/sources/icanteen", editable: false },
            numberOfDays: { type: "number", label: "Počet dní", default: 5, min: 1, max: 14, required: true },
        }
    },
    text: {
        label: "Textová zpráva",
        component: TextWidget,
        defaultSeconds: 6,
        fields: {
            text: { type: "text", label: "Text", default: "", placeholder: "Zadej text...", required: true }
        }
    },
    video: {
        label: "Video",
        component: VideoWidget,
        defaultSeconds: 15,
        fields: {
            fileName: { type: "text", label: "Název souboru", default: "", placeholder: "video.mp4", required: true }
        }
    },
    bakalari: {
        label: "Bakaláři",
        component: BakalariWidget,
        defaultSeconds: 15,
        fields: {
            rowsPerPage: { type: "number", label: "Řádků na stránku", default: 12, min: 1, required: true },
            classFilter: { type: "text", label: "Jen třída", default: "" },
            pageSeconds: { type: "number", label: "Sekund na stránku", default: 8, min: 2, required: true }
        }
    },
    news: {
        label: "Aktuality",
        component: RssNewsWidget,
        defaultSeconds: 15,
        fields: {
            index: {type: "number", label: "Pořadí zprávy", default: 1, min: 1, required: true }
        }
    }
};

const commonFields = {
    className: { type: "text", label: "CSS třída", default: "" },
    css: { type: "textarea", label: "Vlastní CSS", default: "" }
};
Object.values(widgets).forEach((w) => {
    w.fields = { ...w.fields, ...commonFields };
});

