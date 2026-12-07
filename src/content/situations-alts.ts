// Otras formas válidas de decir cada réplica. "modelo :: otra ~ otra más".
// Las contracciones (I'm / I am) y la ortografía americana ya las acepta el corrector.
const RAW = `
Good evening. I have a reservation. :: Good evening. I've got a reservation. ~ Good evening. I have a booking. ~ Good evening. I've got a booking.
It's Smith. S, M, I, T, H. :: My name is Smith. S, M, I, T, H.
Thank you. What time is breakfast? :: Thanks. What time is breakfast? ~ Thank you. What time is breakfast served?
Could you help me with my suitcase, please? :: Could you please help me with my suitcase? ~ Can you please help me with my suitcase?
Yes, please. Could I have a glass of water? :: Yes, please. May I have a glass of water?
Yes, it is. I have never been here before. :: Yes. I have never been here before. ~ Yes, I have never been here before.
I'm staying for five nights. :: I'm staying five nights. ~ I'm going to stay for five nights.
Is there a supermarket near here? :: Is there a supermarket nearby? ~ Is there a supermarket around here?
That's no problem. What time can I check in? :: No problem. What time can I check in? ~ That's not a problem. When can I check in?
Can I leave my suitcase here? :: May I leave my suitcase here?
Is there a nice café near here? :: Is there a nice café nearby? ~ Is there a nice café around here?
Great. I'll come back at two. :: Great. I'll be back at two.

Can I have a large coffee to take away, please? :: May I have a large coffee to take away, please? ~ I'd like a large coffee to take away, please. ~ Can I get a large coffee to take away, please?
Yes, I'd like a cheese sandwich. :: Yes, I would like a cheese sandwich, please.
No, that's all. How much is it? :: No, that's everything. How much is it? ~ No, that's all. How much is that?
Here you are. Keep the change. :: Here you go. Keep the change.
Hi, Tom. This is my friend Ana. :: Hello, Tom. This is my friend Ana.
Excuse me, what time is it? :: Sorry, what time is it? ~ Excuse me, what's the time?
We have to go. The museum opens at half past nine. :: We've got to go. The museum opens at half past nine. ~ We need to go. The museum opens at nine thirty.
Good idea. See you at one o'clock. :: Good idea. See you at one.
Oh. Have you got any cake? :: Oh. Do you have any cake?
I'll have a piece of chocolate cake, please. :: I'll take a piece of chocolate cake, please. ~ I'll have a slice of chocolate cake, please.
Here, please. What time do you close? :: Here, please. When do you close?
Can I pay by card? :: Could I pay by card?

Yes, I'm looking for a warm jacket. :: Yes, I am looking for a warm coat.
I'm a medium. Can I try this one on? :: I'm a medium. Could I try this one on? ~ I'm a medium. Can I try on this one?
It's too big for me. Have you got a smaller one? :: It's too big for me. Do you have a smaller one?
Great, I'll take it. How much is it? :: Great, I'll have it. How much is it? ~ Great, I'll take it. How much does it cost?
How much are these trainers? :: How much do these trainers cost? ~ How much are these sneakers?
That's cheaper than I thought. :: It's cheaper than I thought. ~ That's cheaper than I expected.
I take size forty-two. :: I'm a size forty-two. ~ I wear size forty-two.
Yes, please. They fit very well. :: Yes, please. They fit really well.
Yes, I'm looking for a present for my sister. :: Yes, I'm looking for a gift for my sister.
She usually wears jeans and simple shirts. :: She normally wears jeans and simple shirts.
It's lovely. Have you got it in a smaller size? :: It's lovely. Do you have it in a smaller size? ~ It's beautiful. Have you got it in a smaller size?
Can she change it if it doesn't fit? :: Can she exchange it if it doesn't fit?

Yes, please. I'm looking for the British Museum. :: Yes, please. I'm trying to find the British Museum.
Sorry, could you say that again? :: Sorry, can you say that again? ~ Sorry, could you repeat that?
Is it far from here? :: Is it a long way from here?
Thank you very much for your help. :: Thanks very much for your help. ~ Thank you so much for your help.
Excuse me, do you know where the station is? :: Sorry, do you know where the station is? ~ Excuse me, could you tell me where the station is?
How can I get there? :: How do I get there?
So I turn right after the bridge? :: So do I turn right after the bridge?
How long does it take to walk? :: How long does it take on foot? ~ How long is the walk?
Yes, please. I think I got off at the wrong stop. :: Yes, please. I think I've got off at the wrong stop.
I'm looking for the British Museum. :: I'm trying to find the British Museum.

No, we haven't. Have you got a table for two? :: No. Have you got a table for two? ~ No. Do you have a table for two? ~ No, we haven't. Do you have a table for two?
What do you recommend? :: What do you recommend to us? ~ What would you recommend?
I'll have the soup first and then the fish. :: First I'll have the soup and then the fish. ~ I'll have the soup first, then the fish.
Could we have a bottle of water, please? :: Could you bring us a bottle of water, please? ~ Can you bring us a bottle of water, please?
It was delicious, thank you. :: It was delicious, thanks.
Have you got any ice cream? :: Do you have any ice cream? ~ Do you have ice cream?
Chocolate for me, please. :: I'll have chocolate, please.
Just the bill, please. Can I pay by card? :: Only the bill, please. Can I pay by card? ~ Just the bill, please. Could I pay by card?
Yes, it was delicious, thank you. :: Yes, it was lovely, thank you.
No, thank you. I'm really full. :: No, thanks. I'm really full. ~ No, thank you. I'm very full.
Could we have the bill, please? :: May we have the bill, please? ~ Could you bring us the bill, please?
Is service included in the price? :: Is the service included in the price? ~ Is service included?

A single to the airport, please. :: A single ticket to the airport, please. ~ A one-way ticket to the airport, please.
What time does the next train leave? :: When does the next train leave?
Which platform is it? :: What platform is it? ~ Which platform does it leave from?
How long does the journey take? :: How long is the journey? ~ How long does the trip take?
Here you are. I'm flying to Madrid. :: Here you go. I'm flying to Madrid.
Just one suitcase and this small bag. :: Only one suitcase and this small bag.
Yes, I packed it this morning. :: Yes, I did. I packed it this morning.
Could I have a window seat, please? :: May I have a window seat, please? ~ Could you give me a window seat, please?
Oh no. How long is the delay? :: Oh no. How long is it delayed?
Which gate do we have to go to? :: What gate do we have to go to? ~ Which gate do we need to go to?
I might miss my connection in Madrid. :: I may miss my connection in Madrid. ~ I could miss my connection in Madrid.
Thank you. I'll wait in the café. :: Thanks. I'll wait in the café.

I'm afraid there is a problem with my room. :: I'm afraid there's a problem in my room.
The shower doesn't work and there isn't any hot water. :: The shower isn't working and there's no hot water.
Could you also bring some clean towels? :: Could you bring some clean towels too? ~ Can you also bring some clean towels?
No, that's all. Thank you. :: No, that's everything. Thank you. ~ No, that's all. Thanks.
Not really. My room is very noisy. :: Not really. My room is really noisy.
Yes, and the window doesn't close properly. :: Yes, and the window doesn't shut properly.
That would be great. Is it quieter? :: That would be great. Is it more quiet?
Perfect. When can I move my things? :: Perfect. When can I move my stuff?
I'm sorry to bother you, but I can't sleep. :: Sorry to bother you, but I can't sleep. ~ I'm sorry to disturb you, but I can't sleep.
The people next door are making a lot of noise. :: The people next door are making lots of noise. ~ The people next door are being very noisy.
Could I change rooms if it doesn't stop? :: Could I change room if it doesn't stop? ~ Can I change rooms if it doesn't stop?
Thank you. I'd really appreciate that. :: Thank you. I would really appreciate it.

Excuse me, this isn't what I ordered. :: Sorry, this isn't what I ordered. ~ Excuse me, this is not what I asked for.
I ordered the chicken with rice. :: I asked for the chicken with rice.
And my friend's soup is cold. :: And my friend's soup has gone cold.
Thank you. We've been waiting for a long time. :: Thank you. We've been waiting a long time.
I think there is a mistake in the bill. :: I think there is a mistake on the bill. ~ I think there's an error in the bill.
We only had two drinks, not four. :: We had only two drinks, not four.
And we didn't have any dessert. :: And we didn't have a dessert.
That's fine now. Can I pay by card? :: It's fine now. Can I pay by card?
Excuse me, I think there's a mistake. :: Sorry, I think there's a mistake.
We didn't have any dessert. :: We didn't order any dessert. ~ We didn't have a dessert.
That's all right. Can you bring a new bill? :: That's OK. Can you bring a new bill? ~ That's all right. Can you bring us a new bill?
That's very kind of you. :: That's really kind of you.

I bought these shoes yesterday, but they are too small. :: I bought these shoes yesterday, but they're too small for me.
Yes, here it is. Could I exchange them? :: Yes, here it is. Could I change them?
I need a bigger size. :: I need a larger size.
Have you got them in brown? :: Do you have them in brown?
Yes, one of these shoes is broken. :: Yes, one of the shoes is broken.
I bought them last week and I have only worn them once. :: I bought them last week and I've worn them only once.
No, thank you. I'd like a refund, please. :: No, thanks. I'd like my money back, please. ~ No, thank you. I would like a refund.
No, I paid in cash. :: No, I paid cash. ~ No, I didn't. I paid in cash.
I'm afraid I've lost it. :: I'm afraid I lost it.
I bought them on Saturday morning. :: I got them on Saturday morning.
Yes, I can show you the payment on my phone. :: Yes, I can show you the payment on my mobile.
I'd rather have my money back, if possible. :: I would prefer my money back, if possible. ~ If possible, I'd rather have my money back.

I've got a sore throat and a headache. :: I have a sore throat and a headache. ~ My throat and my head hurt.
I've had it since yesterday. :: I've been like this since yesterday.
I don't think so, but I feel very tired. :: I don't think so, but I feel really tired. ~ I don't think so, but I'm very tired.
Should I take them with food? :: Do I have to take them with food? ~ Do I need to take them with food?
I fell in the street and cut it. :: I fell over in the street and cut it.
It hurts a bit when I move it. :: It hurts a little when I move it.
How often do I have to use it? :: How often should I use it? ~ How often do I need to use it?
Do I need to see a doctor? :: Do I have to see a doctor? ~ Should I see a doctor?
Good morning. I'd like to make an appointment. :: Good morning. I'd like to book an appointment. ~ Good morning. I want to make an appointment, please.
I've had a bad cough for a week. :: I've had a bad cough for one week.
Yes, four o'clock is fine for me. :: Yes, four is fine for me. ~ Yes, four o'clock suits me.
It's Ana Lopez. L, O, P, E, Z. :: My name is Ana Lopez. L, O, P, E, Z.

What's the best way to get to the centre? :: What is the best way to get to the city centre?
Which is faster? :: Which one is faster? ~ Which is quicker?
Where is the nearest station? :: Where's the closest station?
Do I need to change trains? :: Do I have to change trains? ~ Do I need to change?
Does this bus go to the cathedral? :: Is this bus going to the cathedral?
How much is the fare? :: How much is the ticket? ~ What's the fare?
Could you tell me where to get off? :: Could you tell me when to get off? ~ Could you tell me where I have to get off?
How long does it take? :: How long does it take to get there?
Yes, please. How much is it per hour? :: Yes, please. How much is it an hour?
I'll take it for the whole day. :: I'll have it for the whole day. ~ I'll take it all day.
Do I have to wear a helmet? :: Do I need to wear a helmet? ~ Must I wear a helmet?
Could you show me the way to the park? :: Can you tell me the way to the park? ~ Could you tell me how to get to the park?

Hello. Could I speak to Tom, please? :: Hello. May I speak to Tom, please? ~ Hello. Could I talk to Tom, please?
Can I leave a message? :: Could I leave a message?
This is Julia, from his English class. :: It's Julia, from his English class.
Please tell him that I'll call back at five. :: Please tell him I'll call back at five. ~ Please tell him that I'll call again at five.
Sorry, I can't hear you very well. :: I'm sorry, I can't hear you very well. ~ Sorry, I can't hear you properly.
I'm on the train. The signal is very bad. :: I'm on the train. The signal is really bad.
Yes, of course. What time shall we meet? :: Yes, sure. What time shall we meet?
Great. I'll send you a message when I arrive. :: Great. I'll text you when I arrive. ~ Great. I'll send you a message when I get there.
A little. Could you speak a bit louder? :: A little. Can you speak a bit louder? ~ A bit. Could you speak up a little?
Did you say three o'clock? :: Did you say at three? ~ Did you say three?
Sure, I'll send him a message now. :: Sure, I'll text him now.

I don't know the word in English. :: I don't know the English word.
It's a tool that you use to turn screws. :: It's a tool you use to turn screws. ~ It's a tool which is used to turn screws.
It's small and it's made of metal. :: It's small and made of metal.
That's it. How do you spell it? :: That's it. How is it spelt?
It's a person who looks after your teeth. :: It's someone who looks after your teeth. ~ It's a person who takes care of your teeth.
Yes! Now it's a place where you can borrow books. :: Yes! Now it's a place where you borrow books.
This one is a kind of animal that lives in the sea. :: This is a type of animal that lives in the sea. ~ This one is a sort of animal which lives in the sea.
It's much bigger than a car and it isn't a fish. :: It's much bigger than a car and it's not a fish.
Yes, but I don't know the word in English. :: Yes, but I don't know the English word.
It's a thing that you use to hang a picture. :: It's a thing you use to hang a picture. ~ It's something you use to hang up a picture.
It's the one that you hit things with. :: It's the thing you hit things with. ~ It's what you use to hit things.
Great, now I know a new word. :: Great, now I've learnt a new word.

I'm visiting my grandparents in the morning. :: In the morning I'm visiting my grandparents. ~ I'm going to visit my grandparents in the morning.
I'm free in the afternoon. Why? :: In the afternoon I'm free. Why?
That sounds great. What time shall we meet? :: Sounds great. What time shall we meet?
Perfect. See you on Saturday. :: Perfect. I'll see you on Saturday.
I'm afraid I can't. I'm taking an exam. :: I'm afraid I can't. I've got an exam. ~ I'm afraid I can't. I'm sitting an exam.
I'm free on Tuesday after lunch. :: On Tuesday after lunch I'm free.
That's fine. Where are we going to meet? :: That works for me. Where are we going to meet? ~ That's fine. Where are we meeting?
Great. I'll bring the report. :: Great. I'm going to bring the report.
I'm really sorry, but I can't make it. :: I'm very sorry, but I won't be able to make it.
I have to work late that evening. :: I've got to work late that evening. ~ I have to work late that night.
Saturday is perfect. Where shall we meet? :: Saturday is perfect. Where should we meet?
Great, I'm looking forward to it. :: Great, I'm really looking forward to it.

You shouldn't drink coffee in the evening. :: You shouldn't have coffee in the evening.
Why don't you read instead of using your phone? :: Why don't you read instead of using your mobile?
If I were you, I would try some exercise. :: If I were you, I'd try doing some exercise.
If you do it every day, you'll feel better. :: You'll feel better if you do it every day.
You should study a little every day. :: You should study a bit every day.
Why don't you practise with me? :: Why not practise with me?
And you should sleep well the night before. :: And you should get a good night's sleep the night before.
If you forget a word, explain it in another way. :: If you forget a word, explain it in a different way.
Why don't you write down what you spend? :: Why don't you write what you spend down? ~ Why not write down what you spend?
You should cook at home more often. :: You should cook at home more.
If I were you, I would learn some easy recipes. :: If I were you, I'd learn a few easy recipes.
Of course. Come round on Sunday. :: Of course. Come over on Sunday. ~ Sure. Come round on Sunday.

I would buy a house for my parents. :: I would buy my parents a house.
No, I wouldn't. I would get bored. :: No. I would get bored.
If I had enough money, I would go to Japan. :: I would go to Japan if I had enough money.
Of course I would, if you carried my bags. :: Of course, if you carried my bags.
I would live in a small town near the sea. :: I would live in a little town near the sea.
Maybe, but I would have a quieter life. :: Perhaps, but I would have a quieter life.
I would open a café if I knew how to cook. :: If I knew how to cook, I would open a café.
Then I would come back and try something else. :: Then I'd go back and try something else.
I would travel around the world. :: I'd travel round the world.
I don't think so. I would get bored. :: I don't think so. I'd be bored.
If I could choose, I would live near the sea. :: I would live near the sea if I could choose.
No, I would rather help my family. :: No, I'd prefer to help my family.

I'm not sure. I might go to the beach. :: I'm not sure. I may go to the beach. ~ I'm not sure. Maybe I'll go to the beach.
I don't know. It may rain on Sunday. :: I don't know. It might rain on Sunday. ~ I don't know. It could rain on Sunday.
Perhaps. She hasn't decided yet. :: Maybe. She hasn't decided yet.
Sure. I'll probably leave early on Saturday. :: Of course. I'll probably leave early on Saturday.
No, I haven't. They might be in the kitchen. :: No. They might be in the kitchen. ~ No. They may be in the kitchen. ~ No. Maybe they are in the kitchen.
Maybe you left them in your jacket. :: Perhaps you left them in your jacket. ~ You might have left them in your jacket.
I'm not sure. The one you wore yesterday, I think. :: I'm not sure. I think the one you wore yesterday.
I don't think so. They must be somewhere. :: I don't think so. They have to be somewhere.
I'm not sure yet. I might visit my parents. :: I don't know yet. I might visit my parents. ~ I'm not sure yet. I may visit my parents.
I may arrive late, but I'll try to go. :: I might arrive late, but I'll try to go. ~ I might be late, but I'll try to go.
It could rain, so take an umbrella. :: It might rain, so take an umbrella. ~ It may rain, so take an umbrella.
I doubt it. He must be very busy. :: I doubt it. He must be really busy.

So do I. It's very relaxing. :: Me too. It's very relaxing.
Neither do I. I always feel nervous. :: Me neither. I always feel nervous. ~ Nor do I. I always feel nervous.
Neither have I, but I would love to go. :: Me neither, but I would love to go. ~ Nor have I, but I'd love to go.
So am I. Maybe we could go together. :: Me too. Maybe we could go together.
I agree. The end was very slow. :: I agree. The ending was very slow.
That's true, especially the girl. :: That's right, especially the girl.
I'm not so sure about that. :: I'm not so sure about it.
Definitely. Let's watch it together. :: Sure. Let's watch it together.
So did I. I almost fell asleep. :: Me too. I nearly fell asleep.
I agree with you about that. :: I agree with you on that.
Neither did I. It was very strange. :: Me neither. It was very strange. ~ Nor did I. It was really strange.
Really? I would, because the music was lovely. :: Really? I would, because the music was beautiful.
`;

export const ALTERNATIVES: Record<string, string[]> = Object.fromEntries(
  RAW.trim().split('\n').filter(Boolean).map((line) => {
    const [model, others] = line.split(' :: ');
    return [model, others.split(' ~ ')];
  }),
);
