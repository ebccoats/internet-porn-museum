# Internet Porn Musem reboot journal

Picking the project back up a year or so later. 

### TODO:
- Move the prototype over from `craigslistverse` project
- Change prototype over from bun to node/React
- Get the artifact crumbling working
- Get the curator messages working
- Model, shade, export the monitor
- Do the layout for phone & desktop
- Write the copy


#### 7/14/26 - Tuesday

I moved the prototype over from `craigslistverse` project to this one, got it working again as a node/React/Vite project with Cursor telling me what to do. I'm keeping Cursor in "ask" mode because part of the point of this project is to learn the coding side better. 

I spent a few days modeling and remodeling the computer monitor in Blender, and then figured out that the topology was so messed up that I couldn't use smoothing... so I'll have to watch some tutorial videos and try modeling it again. 

#### 7/16/26 - Thursday

Today my goal is to get the ascii nude showing and the highlight-crumbling thing working superficially, and then hooking that up to the database. I'll have to remember what I was planning to do with the database... there are a few different options for how to structure it:

- record time & span highlighted, calculate the change when page is loaded
    - allows for playback, which is cool
    - there would have to be a TON of records in order to lag page loading because of calculations, probably?
- keep the whole ASCII image in a table, with a "pristine" value and a "current" value, page pulls from current when loaded
    - seems like it would be faster than the first option but I want to record events anyway so probably should do first version.

Progress: 
- got sidetracked on database schema. I fixed it all up though.
- I did get the disintegration on highlight and dust falling off working though!


#### 7/22/26 - Wednesday

ok fixed some session stuff to get it basically working again. 













