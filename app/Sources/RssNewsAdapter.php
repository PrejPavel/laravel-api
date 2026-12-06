<?php

namespace App\Sources;

use App\Sources\SourceAdapter;
use Carbon\Carbon;
use Illuminate\Support\Str;
use RuntimeException;

class RssNewsAdapter extends SourceAdapter
{

    /**
     * @inheritDoc
     */
    public function key(): string
    {
        return "news";
    }

    /**
     * @inheritDoc
     */
    //TODO: think about the limit and how it should work
    public function fetch(): array
    {
        $url = 'https://www.spseiostrava.cz/cs/aktuality?format=feed&type=rss';
        $reponse = $this->http()->get($url);
        $items = [];

        if ($reponse->getStatusCode() !== 200) {
            throw new RuntimeException('Chyba HTTP při stahování RSS novinek: ' . $reponse->getStatusCode());
        }

        libxml_use_internal_errors(true);
        $xml = simplexml_load_string($reponse->getBody());

        if ($xml === false) {
            $errors = libxml_get_errors();
            libxml_clear_errors();
            $detail = !empty($errors) ? ' (' . trim($errors[0]->message) . ')' : '';
            throw new RuntimeException('SimpleXML dostal špatné XML z novinek' . $detail);
        }
        libxml_clear_errors();

        if (!isset($xml->channel->item)) {
            return $items;
        }

        foreach ($xml->channel->item as $item) {
            /*
            $categories = [];
            foreach ($item->category as $category) {
                $cat = trim((string) $category);
                if ($cat !== ""){
                    $categories[] = $cat;
                }
            }
            */
            $html = (string) $item->description;
            // 1. Odstraní celé odstavce (včetně <p style="...">), které obsahují jen {plugin} značku
            $html = preg_replace('/<p\b[^>]*>(?:\s|&nbsp;)*{[^}]*}(?:\s|&nbsp;)*<\/p>/i', '', $html);
            // 2. Odstraní zbylé {plugin} značky vložené přímo uvnitř odstavců s textem
            $html = preg_replace('/{[^}]*}/', '', $html);

            // 3. Převede konce odstavců a <br> na \n ještě před odstraněním HTML tagů
            $html = preg_replace('/<br\s*\/?>/i', "\n", $html);
            $html = preg_replace('/<\/p>/i', "\n\n", $html);

            $plainText = html_entity_decode(strip_tags($html), ENT_QUOTES, 'UTF-8');
            // Odstraní nezlomitelné mezery a tabulátory, ale zachová běžné mezery a \n
            $plainText = preg_replace('/[^\S \n]+/', ' ', $plainText);
            // Sloučí 3 a více odřádkování do jednoho prázdného řádku
            $plainText = trim(preg_replace('/\n{3,}/', "\n\n", $plainText));

            $pubDate = trim((string) $item->pubDate);
            $formattedDate = Carbon::parse($pubDate)->toIso8601String();

            $items[] = [
                "title" => trim((string) $item->title),
                "link" => trim((string) $item->link),
                //INFO: didn't ended up liking the limit, subject to change
                //"description" => Str::limit($plainText, 480),
                "description" => Str::limit(trim($plainText), 480 ),
                "pubDate" => $formattedDate,
                //"categories" => $categories,
            ];
        }
        return array_slice($items, 0, 5);
    }
}
