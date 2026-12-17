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

I showed Tony the monitor I had modeled in Blender and how it was breaking when I rendered it, and how I had to just go in and model it from scratch again, and he awesomely offered to do some hacky retopologizing in Zbrush so I could at least use it as a placeholder until I got around to modeling it properly. 

The pixel dust commits its location and is persistent from session to session. 

#### 7/23/26 - Thursday

Project for today is implementing the layout and getting the curator dialogs working. This probably means messing around with LazySQL a bit to create rows for the dialog and also changing the db-tui setup so it's not trying to run on the same ports as the local museum page.

Ok I got the computer window and the dust constraint working. 

Now I need to get the pixel dust rendering behind the scroll bars inside the window. I have instructions for it now but need to implement. 

I added the reset path in the server after I sent the link to Tony and he selected the lady until it completely vanished haha

Still to do:
- Make the initial position of the artwork inside the screen variable
- Create basic path for curator
- barrel distortion/webGL distortion to warp screen contents (wait until final Blender asset is working so I am warping to the correct screen)
- make the pixel dust slopes on the sides of the screens nicer
- redo the Blender monitor with proper topology and rig to "turn around" (plus cord rigged too)
- CSS under the monitor screen to represent the pedestal the monitor is on
- textured background image should be more fine-grained (to match the "size" of the Blender monitor)
- pixel dust should stay pinned properly even when window is resized
- make the whole thing work on mobile too (responsive layout)
- fix the fonts
- make the content of the text card actually good
- can 'refresh' reattach the same session id?
- put smoething in local storage? 
- dialog paths tag arrays should be nullable







