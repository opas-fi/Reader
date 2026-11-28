import {beforeEach,afterEach,expect,it,vi} from 'vitest';
import {act,cleanup,renderHook} from '@testing-library/react';
import {useChapterPlayback} from '../hooks/useChapterPlayback';
import type {Verse} from '../types';
import one from '../../public/data/verses/1.json';
import short from '../../public/data/verses/112.json';
beforeEach(()=>{Element.prototype.scrollIntoView=vi.fn();});
afterEach(()=>{cleanup();document.body.replaceChildren();vi.restoreAllMocks();});
it('validates deep-link selection as data arrives and isolates notification state from older chapters',()=>{
 const node=document.createElement('div');node.id='v3';document.body.append(node);
 const {result,rerender}=renderHook(options=>useChapterPlayback(options),{initialProps:{chapterId:1,requestedVerse:3,verses:[] as Verse[],loading:true}});expect(result.current.selectedVerse).toBe(3);expect(node.scrollIntoView).not.toHaveBeenCalled();
 rerender({chapterId:1,requestedVerse:3,verses:one,loading:false});expect(result.current.selectedVerse).toBe(3);expect(node.scrollIntoView).toHaveBeenCalledWith({block:'start'});const oldPosition=result.current.onPosition,oldState=result.current.setPlaybackState;
 act(()=>result.current.onPosition({verse:'1:4',word:1,words:[1]}));expect(result.current.selectedVerse).toBe(4);
 rerender({chapterId:112,requestedVerse:4,verses:one,loading:false});expect(result.current.playback.verse).toBeNull();expect(result.current.selectedVerse).toBe(4);rerender({chapterId:112,requestedVerse:4,verses:short,loading:false});expect(result.current.selectedVerse).toBe(4);
 act(()=>{oldPosition({verse:'1:3',word:1,words:[1]});oldState({playing:true,busy:false,error:false,source:'/audio/ayah/7/001003.mp3',basmala:false});result.current.onPosition({verse:'1:3',word:1,words:[1]});});expect(result.current.playback.verse).toBeNull();expect(result.current.playbackState.source).toBe('');expect(result.current.selectedVerse).toBe(4);
 act(()=>result.current.onPosition({verse:'112:2',word:1,words:[1]}));expect(result.current.selectedVerse).toBe(2);expect(result.current.playback.words).toEqual([1]);act(()=>result.current.onPosition({verse:null,word:null,words:[]}));expect(result.current.playback.verse).toBeNull();expect(result.current.selectedVerse).toBe(2);
 rerender({chapterId:112,requestedVerse:999,verses:short,loading:false});expect(result.current.selectedVerse).toBe(1);rerender({chapterId:112,requestedVerse:0,verses:[],loading:true});expect(result.current.selectedVerse).toBe(1);rerender({chapterId:112,requestedVerse:NaN,verses:[],loading:true});expect(result.current.selectedVerse).toBe(1);
});
it('forwards manual single/continuous intents to the existing player and tolerates an unavailable handle',()=>{
 const {result}=renderHook(()=>useChapterPlayback({chapterId:112,requestedVerse:1,verses:short,loading:false}));const start=vi.fn(),toggle=vi.fn();result.current.player.current={start,toggle,stop:vi.fn(),retry:vi.fn()};act(()=>result.current.seekToVerse('112:3'));expect(result.current.selectedVerse).toBe(3);expect(start).toHaveBeenCalledWith('112:3');act(()=>result.current.playVerse(short[3]));expect(result.current.selectedVerse).toBe(4);expect(toggle).toHaveBeenCalledWith('112:4',true);result.current.player.current=null;act(()=>{result.current.seekToVerse('112:1');result.current.playVerse(short[1]);});expect(result.current.selectedVerse).toBe(2);
});
