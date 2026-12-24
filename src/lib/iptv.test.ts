import { describe, expect, it } from "vitest";
import { parseIptvPlaylist } from "./iptv";

describe("parseIptvPlaylist", () => {
  it("parses HTTPS HLS channels with metadata and deduplicates URLs", () => {
    const playlist = `#EXTM3U
#EXTINF:-1 tvg-logo="https://logos.example/one.png" group-title="News" tvg-country="KE",Channel One, East

#EXTVLCOPT:http-user-agent=TV
https://streams.example/one.m3u8?token=abc
#EXTINF:-1 group-title="Documentary",Channel Two
https://streams.example/two.m3u8
#EXTINF:-1 group-title="News",Duplicate
https://streams.example/one.m3u8?token=abc`;

    expect(parseIptvPlaylist(playlist)).toEqual([
      {
        name: "Channel One, East",
        url: "https://streams.example/one.m3u8?token=abc",
        logo: "https://logos.example/one.png",
        group: "News",
        country: "KE",
      },
      {
        name: "Channel Two",
        url: "https://streams.example/two.m3u8",
        group: "Documentary",
        country: undefined,
      },
    ]);
  });

  it("skips insecure, non-HLS, and incomplete entries", () => {
    const playlist = `#EXTM3U
#EXTINF:-1,HTTP stream
http://streams.example/channel.m3u8
#EXTINF:-1,Web page
https://streams.example/watch
#EXTINF:-1,Missing URL
#EXTINF:-1,Next channel
https://streams.example/next.m3u8`;

    expect(parseIptvPlaylist(playlist).map((channel) => channel.name)).toEqual(["Next channel"]);
  });
});
