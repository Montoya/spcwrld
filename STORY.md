# How I Recreated Nintendo’s Space World ’96 in My Browser

I recently found myself trying to figure out what was on the other side of a row of televisions at a trade show in Japan 30 years ago.

As it turns out, probably nothing.

I should explain.

I made a [3D re-creation of Space World ’96](https://spaceworld.homerow.club/), an event Nintendo held at Makuhari Messe in Chiba, Japan, from November 22 to 24, 1996. You can walk around the show floor, check out 79 games for the Nintendo 64, Super Famicom and Game Boy, and even take a seat in a theater and watch Japanese TV shows about the event. It runs in your browser and works on your phone too.

![The Nintendo 64 aisle with the giant controller hanging overhead](public/space-world-96.jpg)

*Yes, they really did hang a giant Nintendo 64 controller from the ceiling.*

Even if you’re not familiar with Space World ’96, there’s a good chance you’ve seen [this video of Zelda 64](https://archive.org/details/1996-11-zelda-64-shoshinkai-1996-build). It’s all of 8½ seconds long. Pay close attention to what’s in the treasure chest at the very end.

![The Triforce in a treasure chest in the 1996 Zelda preview](public/references/zelda-chest.jpg)

*If you spent hours trying to figure out how to get the Triforce in Ocarina of Time, this probably didn’t help.*

This video is a very early preview of what would become The Legend of Zelda: Ocarina of Time (my personal Best Game Ever Made). The final game contains almost nothing from this early preview. The preview was essentially an early tech demo before the game was even developed. But this little video was one of the things that made Space World ’96 so legendary.

What I wanted to do was make it possible for someone who wasn’t even alive in 1996 to go to Space World. So instead of sending you a link to a video of Zelda 64 (which I just did), I could send you [here](https://spaceworld.homerow.club/#game/zelda-64) and you could watch it on a simulated display as it would have appeared at the show. And when you’re done watching it, you can turn around and see what else Nintendo was showing off at the time.

That last part turned out to be a lot of work!

## Why Space World ’96?

Space World was something I only read about in video game magazines as a kid. Nintendo was my favorite brand, and hearing about an exclusive expo that showcased upcoming games and hardware was fascinating to me. I dreamed of someday attending a Space World event, but by the time I was old enough to do such a thing, it no longer existed (the last edition of Space World was in 2001).

If you’re familiar with E3 (the Electronic Entertainment Expo), imagine going to E3 and finding out the entire show is the Nintendo booth. Now imagine you’re 10 years old and they actually let you in.

Nintendo had been putting on [its own show in Japan since 1989](https://en.wikipedia.org/wiki/Nintendo_Space_World). The name you’ll come across a lot if you read about the early shows is Shoshinkai, which was also the name of [the association of wholesalers that distributed Nintendo’s games in Japan](https://da.lib.kobe-u.ac.jp/da/kernel/80500104/80500104.pdf#page=9). It was an opportunity for Nintendo and all the companies making games for Nintendo’s systems to get together and show the people who would be selling those games what they had coming out.

Incidentally, Nintendo was doing both shows. In May of 1996, you could [play Super Mario 64 at E3 in Los Angeles](https://www.virtual-boy.com/events/e3-1996/articles/733030/) if you happened to be in the video game industry. In November, Nintendo reserved the first day of Space World for the industry and the press and [opened it up to the public on Saturday and Sunday](https://archive.org/details/famimaga-64-issue-11-november-29th-1996/page/n115/mode/1up). So if you happened to be a kid living in Japan, you could spend your Saturday [playing Mario Kart 64](https://web.archive.org/web/19961222150158/http://www.nintendo.com/newsroom/features/show/show.html) before you could buy it.

1996 was a particularly interesting Space World because it was early in the life cycle of the Nintendo 64, the console that, at least for me, represented a quantum leap forward in gaming. The event included one of the first looks at the fabled Nintendo 64 Disk Drive add-on, which received a ton of attention for years but never saw the light of day outside of Japan, as well as early footage for the much-anticipated “Zelda 64” (which eventually became The Legend of Zelda: Ocarina of Time) and “EarthBound 64” aka “Mother 3” (which was eventually canceled and repurposed into a GBA game that never came stateside).

So when GPT-6.3 was released and I was thinking of something immersive and 3D to make with it, I decided it would be cool to try to re-create the Space World expo as accurately as possible so anyone who missed out on it (or was there but wants to relive it) could experience it. What followed was a fascinating journey of unearthing a microcosm of video game history, with a few doses of artistic license to fill in some gaps. The end result is not a perfect facsimile of the original event, but that’s largely because there isn’t a whole lot of recorded information about the event! The videos and pictures and descriptions of what was showcased at the event are, unfortunately, incomplete. However, I’m proud of what the LLM and I were able to pull together to bring this project to life. What follows is a deep dive into the process, some of the decisions that were made, the techniques used to make this experience as immersive and realistic as possible, and what I learned about Space World ’96 along the way.

## What else was Nintendo showing off at the time?

For example, did you know that Mischief Makers was shown at Space World ’96? It was called Trouble Makers in Japan. You can see it about 8 minutes and 39 seconds into [this VHS tape of upcoming Nintendo 64 games](https://archive.org/details/nintendo-64-96-97-shinsaku-software-intro-video-vhs-1996?start=519).

Now, just because a game was on this tape doesn’t mean it was shown at Space World. And even if you knew it was shown at Space World, how would you know if you could actually play it?

Well, someone was nice enough to scan [the official Nintendo 64 guide that was handed out at the event](https://archive.org/details/nintendo-64-96-images/page/n15/mode/2up) and upload it to the Internet Archive. On page 29, under Enix, you’ll find Trouble Makers listed as a video exhibit. Further, the folks at [Club Nintendo México](https://archive.org/details/club-nintendo-ano-06-no-02-mexico/page/n27/mode/1up) went to the show and reported that you could only watch a video of the game. Here’s what they printed in the magazine.

![Trouble Makers as it appeared in Club Nintendo México](public/references/mex97-trouble.jpg)

*All 3 scenes pictured here are in the 4½ seconds of footage on the VHS tape.*

So now you can [walk up to a TV and watch those 4½ seconds](https://spaceworld.homerow.club/#game/trouble-makers). I can’t tell you if that’s the entire video they showed or even if I put the TV in the right place. I can tell you that at one point, while testing this project, I walked up to it, looked to my left and thought, why is there a bare wall here? Did we forget to put games on this side?

Here’s the floor plan from [Famimaga 64](https://archive.org/details/famimaga-64-issue-11-november-29th-1996/page/n6/mode/1up), a Japanese video game magazine. Look at the row on the right.

![The advance plan shows two sides to both rows of Nintendo 64 stations](public/references/fam11-rows.jpg)

And here’s the same section of the floor plan from [the guide they gave out at the show](https://archive.org/details/nintendo-64-96-images/page/n7/mode/1up).

![The distributed plan has a single line of stations on the right](public/references/swguide-rows.jpg)

See the difference? In the first diagram you have people playing games on both sides of the row. In the second one you have 15 stations facing one way and if you walk around to the other side you get to look at the backs of 15 cabinets.

I can't say for sure which one is correct. I was not able to find any photos that showed this section of the expo. However, my best guess is that the final floor plan didn't end up having displays set up in this section. Maybe they didn't have enough time to set it up, or maybe they needed to cut costs... good-looking TVs were expensive back then! So in the interest of trying to be as accurate as possible, I went with the second diagram. The empty wall stayed.

## Have you ever played Rev Limit?

Rev Limit was a much-hyped racing game for the N64 that had a big presence at Space World '96. I didn’t even know about Rev Limit when I started this project. Or maybe I read about it in a magazine when I was a kid, but I certainly didn’t remember it.

Apparently, if I had gone to Space World ’96 and wanted to play it, I should have made it a point to be at the SETA booth at 10:30 in the morning.

How do I know this? [It’s on page 41 of the guide](https://archive.org/details/nintendo-64-96-images/page/n21/mode/1up). SETA was holding time trials for this Nintendo 64 racing game at 11 AM and 1 PM and handing out tickets 30 minutes in advance. [Dan Owsen from Nintendo of America](https://web.archive.org/web/19961222150158/http://www.nintendo.com/newsroom/features/show/show.html) got to try 2 tracks. And thanks to a Japanese TV crew, you can actually see what it was like to play it at the show.

[Watch the Rev Limit time trial at Space World ’96](public/demos/timetrial.mp4)

*From the December 11, 1996, episode of [Game Catalogue II](https://archive.org/details/game-catalogue-2-1996-12-11?start=427).*

Rev Limit had some features that were technically impressive for its time, like [dynamic lighting and changing weather conditions](https://www.igdb.com/games/rev-limit/presskit) on the tracks. Unfortunately, after years of delays, the game was eventually [canceled](https://www.unseen64.net/2008/04/04/rev-limit-unreleased/). 20 years after Space World ’96, [a playable prototype surfaced in Japan](https://www.nintendolife.com/news/2016/09/lost_nintendo_64_racer_rev_limit_rolls_out_of_the_garage), and you can [watch someone play it on YouTube](https://www.youtube.com/watch?v=Gjet-4S0gAI). However, as far as I can tell, nobody has publicly released a ROM dump (a copy of the game data from the cartridge that you could load into an emulator and play yourself). So for those of us who’d like to see Rev Limit in action, video is all we have. If you [visit the SETA booth](https://spaceworld.homerow.club/#game/rev-limit), you can watch the time trial and pull up the prototype video to compare the two. There are also [a few seconds of Rev Limit on that same VHS tape](https://archive.org/details/nintendo-64-96-97-shinsaku-software-intro-video-vhs-1996?start=528) I mentioned earlier. That’s the clip you’ll see if you happen to come across the game a second time over in the Nintendo 64 section.

Rev Limit was not the only impressive title SETA was showing off at the event. It may not look like much, but [Morita Shogi 64](https://spaceworld.homerow.club/#game/morita-shogi-64), a Japanese chess game being displayed to the side, actually had a modem built into the cartridge which enabled online multiplayer. [Here’s how you hooked up the phone line](https://emulation64.net/pdf/N64%20-%20Morita%20Shougi%2064%20%28Japonais%29.pdf#page=26).

## How do you Google something that happened in 1996?

One thing that helps immensely is knowing what it was called in 1996.

For example, I’ve been calling this thing Space World ’96 for this entire article, but Nintendo didn’t start calling the whole event [Nintendo Space World until 1997](https://www.nintendo.co.jp/3ds/interview/aqej/vol5/index2.html).

So why am I calling it Space World ’96? Well, take a look at [the cover of the official guide](https://archive.org/details/nintendo-64-96-images/page/n0/mode/1up). In the upper right corner it says 第8回初心会ソフト展示会 (8th Shoshinkai Software Exhibition). And right underneath that, in much bigger letters, it says NINTENDO 64 スペースワールド’96 (Nintendo 64 Space World ’96).

So if you’re looking for footage of Space World ’96, try searching for “Shoshinkai” or “初心会96” or “スペースワールド96”. And if you’re looking for a particular game, it helps to know what it was called in Japan, what it was called while it was in development and, in some cases, what it was called before it was canceled.

Or you could just watch an episode of [64 Mario Stadium](https://archive.org/details/64-19961128), a Japanese TV show. This episode aired 4 days after Space World ended.

I highly recommend doing this, by the way.

At [1:16](https://archive.org/details/64-19961128?start=76) I noticed there were trusses over the seats for the Mario Kart 64 tournament. So we added those. At [4:36](https://archive.org/details/64-19961128?start=276) you get a good look at the Tomy booth. You can see the big red TOMY logo and the blue section for the Game Boy, but what I really wanted was a good look at the artwork for Macross: Another Dimension. I found that in [a completely different video from NicoNico](https://archive.org/details/niconico-sm9026786?start=203).

I was using OpenAI Codex to research the show, write the code and process the images and videos, and a lot of my interactions with Codex involved pointing out things in the background of videos. Here’s an actual prompt of mine.

> ah see each booth has a full N64 console under a clear box

You can see what I’m talking about in [this picture from Nintendo’s website](https://web.archive.org/web/19961222150158/http://www.nintendo.com/newsroom/features/show/10.jpg). Once you know what to look for, you can start to figure out how the stations were put together, where the controllers went, how the rails were connected, etc. The floor plan tells you how many of these things you need to make.

For some of the smaller publishers, I had a booth number, the width of the booth and very little else. So we used pictures of other booths to figure out how to put those together. For Tomy, I actually had enough images to make a really ugly collage, which is what was over the booth for a while until I asked Codex to use image generation to redraw it as one continuous piece of artwork. You can see [the references, the prompt and the finished product here](https://github.com/Montoya/spcwrld/blob/main/REDRAWS.md#tomy-header).

And at [7:24](https://archive.org/details/64-19961128?start=444) you can see the host of 64 Mario Stadium looking at a picture of himself on a rotating cube. This was a demo for the 64DD, a disk drive attachment for the Nintendo 64. The first time I walked up to this demo in my virtual Space World, I saw 4 pictures arranged in a grid, which is how they appeared [in the magazine](https://archive.org/details/club-nintendo-ano-06-no-02-mexico/page/n12/mode/1up). Well, the whole point was that you could see yourself on a rotating cube! So now 3 of the photos from the magazine are mapped to opposite sides of a cube, and if you go to [the 64DD demo](https://spaceworld.homerow.club/#64dd), you can even put your own picture on it.

Incidentally, that episode of 64 Mario Stadium was so useful I ended up putting the whole thing in the theater.

## How much video do you need to make a video?

Here’s another actual prompt of mine.

> please edit the turok video loop, it shows earthbound for a split second

This is what happens when you take a VHS tape with a whole bunch of games on it and cut it up into individual videos to play on a whole bunch of TVs. The clip for Turok now starts 538.74 seconds into the tape and ends at 543.26 seconds.

As for EarthBound 64 (Mother 3), I would have loved to have had another split second of footage.

The [promo I was working with](https://mother4ever.net/videos-mother3/) was 1.9 seconds long. Then I came across [this GameXplain video](https://www.youtube.com/watch?v=JnZBjblEPoA) and asked Codex how it compared to what we had. It turns out the footage came from a December 11, 1996, episode of [Game Catalogue II](https://archive.org/details/game-catalogue-2-1996-12-11?start=627).

We already had that episode!

Someone had taken a video camera to Space World and filmed the TVs. So we cropped out 2 shots, one of a band and one of a flying snake, and combined them with the 4 shots from the promo. At one point, you would see the whole thing play at normal speed and then again at ⅓ speed. I thought ⅓ speed was painfully slow. Why not just play the whole thing once at ½ speed and loop it?

Well, the 2 videos we were working with were already playing at different speeds. And of the 4 shots in the promo, the first 2 were 19 frames each. The shot of the forest was 8 frames long. At 30 frames per second, even at ½ speed, you get about half a second to look at the forest.

So the band and the flying snake play at ½ speed, the stage and the desert chase at ⅓ speed, the forest at ⅕ speed and the pig machines at ¼ speed. If you’re curious how to do this with FFmpeg, [here’s the script](https://github.com/Montoya/spcwrld/blob/main/scripts/mother.mjs).

[Watch the finished Mother 3 loop](public/demos/mother.mp4)

*You can watch both of the original clips at the [Mother 3 exhibit](https://spaceworld.homerow.club/#game/mother-3). I put this sequence together for the virtual show.*

## What if you can’t find a video?

In some cases I cheated... sort of. For example, [this Snoopy game for the Game Boy](https://spaceworld.homerow.club/#game/snoopy-no-hajimete-no-otsukai) came out in Japan on December 21, 1996, less than a month after Space World. I couldn’t find any footage of what was shown at the expo. It might have been the retail game in a playable format, since the event was only a month away from the release date, or it might have been a video of the game. But I figured that a video from the retail release would be a pretty good approximation of what might have been shown, so I used that. When you interact with this game you’ll see that it’s footage of the retail version.

I did the same thing for several other games that came out within a month of Space World. When I couldn’t find footage from the show, I used footage of the retail game.

For some other games, I could only find images in magazines of what was shown, and the scans were poor quality. For example, here’s a scan from [Multi Racing Championship](https://spaceworld.homerow.club/#game/multi-racing-championship):

![A blue and yellow car alongside a red car in the original Club Nintendo México scan](public/screens/mex97-23-mrc2.jpg)

Now imagine walking up to a TV and seeing this image blown up to fill the screen. It looked pretty bad! So I asked Codex to use image generation to take its best guess at what the screenshot looked like before it was printed in a magazine. I was so happy with how the 6 screenshots of Multi Racing Championship came out that I had it do the same thing for another 66 screenshots.

Here’s the AI-generated version of the screenshot above. See if you can tell me how fast the car is going.

![Discarded AI reconstruction of Multi Racing Championship showing a speed of 190](article-images/multi-racing-ai-example.png)

190 km/h, right? Now scroll back up and take a look at the original scan. The bottom of the speedometer is cut off. Where did that number come from?

Well, that’s the problem. I went through the images and found way too many inaccuracies. And here I was spending all this time trying to figure out if there were TVs on the other side of a row of cabinets, only to turn around and make stuff up to put on the TVs!

So I took all 72 of the AI-generated screenshots out of the virtual show and went back to the original scans. As bad as some of them look, I’d much rather show you exactly what I found.

## Now let’s make the picture quality worse

If you’ve ever played an old video game on a modern TV, you probably have some idea of where I’m going with this.

I built Space World with Three.js, a JavaScript library for doing 3D graphics in the browser. One of the nice things about doing this in 3D is that if you want the glass on the front of a CRT to curve outwards, you can actually make it curve outwards. Walk up to a TV and look at it from the side and you’ll see it in action.

There’s also a shader that bends the picture, darkens the edges a bit and adds a little bit of glare and some very faint horizontal scanlines. As you walk away, the scanlines fade out, while they’re easy to see up close.

Some videos were taken from footage of the event, where you had a video camera filming the displays. In those, the scanlines, glare, and curvature are all visible in the video already, so the effects aren’t applied in those cases.

Meanwhile, at the Imagineer booth there’s a video wall made up of 4 TVs showing one video. So the effect was applied 4 times. Each TV has its own curvature!

Of course, if you’re going to have hundreds of simulated TVs in a 3D environment all playing their own videos, that’s going to perform poorly on a typical phone. I found this out pretty quickly when I walked up to a TV on my phone and saw everything grind to a halt.

To fix this, the browser plays up to 3 videos at a time on desktop and just 1 on mobile, giving preference to the TVs closest to you that you can actually see. The other TVs cycle through frames sampled from the videos instead of playing the videos. This way the whole experience works on a phone, in portrait or landscape.

## There is so much more...

One of the things I really like about this project is that someone who recorded a TV show in Japan in 1996 inadvertently helped me figure out how to hang a sign over a bunch of chairs 30 years later. I learned so much in the process of building this. Some of my first prompts were essentially “I don’t actually know a lot about what was shown at this event or what it even looked like... I need you to do research and find a lot of evidence.” And Codex delivered. What would have taken months to pull together was captured and organized in a matter of hours. As you walk around the show floor, you can press E or tap to interact with any of the booths and see all of the evidence that was found.

However, this project also made it painfully clear that there is a lot of missing information about this show. Footage has been lost, or in some cases was never preserved, and decent pictures are few and far between. Codex did find a scan of [the official guide for the event on Internet Archive](https://archive.org/details/nintendo-64-96-images), but even that didn't have photos of everything shown at the event.

Like any preservation project, the work here never ends. If you were at Space World ’96 and you have videos, pictures, or even a personal account of what you saw, I’d love it if you could share that with me. It would be amazing if we could increase the available knowledge about this event, even 30 years after it took place. Even if all you have is a picture of something really boring, like the back of a row of TVs.

[Visit Space World ’96](https://spaceworld.homerow.club/) · [Browse the games](https://spaceworld.homerow.club/#games) · [View the source on GitHub](https://github.com/Montoya/spcwrld) · [Read the research notes](https://github.com/Montoya/spcwrld/blob/main/RESEARCH.md)
