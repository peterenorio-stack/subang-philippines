export type Story = {
  slug: string;
  type: "Press Release" | "Project Story" | "Volunteer Story";
  title: string;
  date: string;
  dateValue?: string;
  excerpt: string;
  body: string[];
  image: string;
  category: string;
  partner?: string;
};

export const stories: Story[] = [
{
  slug: "subang-siquijor-christmas-giving-cang-apa-larena-2026",
  type: "Project Story",
  title: "Subang - Province of Siquijor Brings Christmas Giving to Children and Residents of Barangay Cang-apa, Larena",
  date: "December 20, 2026",
  dateValue: "2026-12-20",
  excerpt: "More than 50 children and residents of Barangay Cang-apa, Larena, joined Subang - Province of Siquijor for a Christmas gathering centered on learning, fellowship, community participation, and the spirit of giving.",
  body: [
    "On December 20, 2026, in the spirit of Christmas and community solidarity, Subang - Province of Siquijor brought its Christmas Giving initiative to Barangay Cang-apa, Larena, Siquijor, benefiting more than 50 children and residents through a day of meaningful activities, learning, fellowship, and sharing.",
    "Organized in collaboration with the Barangay Council of Cang-apa and the Local Government Unit of Larena, the initiative sought to make the Christmas season more meaningful through community engagement and the spirit of giving.",
    "The program featured a learning session led by Raf B. Jimenez, Executive President of Subang - University of San Carlos, followed by interactive activities that brought participants together. A community game, raffle draw, and unity dance provided opportunities for recreation, connection, and shared celebration. The gathering concluded with a photo opportunity and the distribution of food to beneficiaries.",
    "The initiative was made possible through the generosity and support of individual sponsors Marjorie Galleto, Jholivee Magsayo, Hon. Wilkie T. Bragas, Patricia Mariella Aljas, and Fritzie Omandam.",
    "Subang also recognizes the support of members of the Sangguniang Panlalawigan of Siquijor, led by Hon. Dindo A. Tumala, Vice Governor and Presiding Officer, together with Board Members Hon. Brylle Deeiah T. Quio, Hon. Teodoro G. Jumawan Jr., Hon. Rene Francisco M. Woo, Hon. Erson U. Digal, Hon. Rommel O. Dimagnaong, Hon. Irving Roy A. Vios, and Hon. Heddah V. Largo. The acknowledgment also includes the Ex-Officio Members: Hon. Joseph J. Lingo-Lingo, Liga ng mga Barangay President; Hon. Christian Ian B. Cariño, SKPF President; and Hon. Abner E. Lomongo, PCL President. Their support reflects the value of collaboration and shared responsibility in advancing community-centered initiatives.",
    "Subang - Province of Siquijor extends its heartfelt gratitude to the Barangay Council of Cang-apa, the Local Government Unit of Larena, all individual sponsors, members of the Sangguniang Panlalawigan, and everyone who contributed their time, resources, and support to make the initiative possible.",
    "Through this Christmas Giving initiative, Subang - Province of Siquijor continues to uphold its commitment to community service. The gathering reflects the true meaning of the season, found not only in what is shared, but also in the connections built, the solidarity nurtured, and the lives touched through collective acts of kindness."
  ],
  image: "/assets/stories/subang-siquijor-christmas-giving-cang-apa-larena-2026.jpg",
  category: "Community Development",
  partner: "Barangay Council of Cang-apa; Local Government Unit of Larena; Sangguniang Panlalawigan of Siquijor; Individual Sponsors"
},
{
  slug: "peter-enorio-sustainability-session-live-screening-panel-cnu-leaders-congress-2026",
  type: "Press Release",
  title: "Subang Philippines Executive President Leads Sustainability Session, Chairs Live Screening Panel at CNU Leaders' Congress",
  date: "November 20–22, 2026",
  dateValue: "2026-11-20",
  excerpt: "Subang Philippines Executive President Peter John C. Enorio contributed to the 21st CNU Main Campus Leaders' Congress through a session on project execution and sustainability and the evaluation of student-led initiatives.",
  body: [
    "Subang Philippines Executive President Peter John C. Enorio contributed to the 21st Cebu Normal University Main Campus Supreme Student Council (CNU Main-SSC) Leaders' Congress (LeadCon), serving as a resource speaker and Chairperson of the Live Screening Panel. The three-day congress was held on November 20–22, 2026, at Cebu Normal University (CNU) Main Campus in Cebu City.",
    "On November 20, Enorio served as resource speaker for the session titled \"Beyond the Pitch: Executing and Sustaining Projects.\" The session formed part of the congress's leadership development activities, which aimed to connect leadership concepts with practical applications through the development of sustainable community solutions.",
    "His discussion emphasized the importance of moving beyond project conceptualization and presentations toward effective implementation and long-term sustainability. He highlighted the need for student leaders to consider how their proposed initiatives can respond to actual community needs, be carried out effectively, and remain relevant beyond their initial implementation. An open forum and practical workshop also allowed participants to apply the concepts discussed to their respective project initiatives.",
    "On November 21, Enorio served as Chairperson of the Live Screening Panel, overseeing the screening and evaluation of participating student-led projects across all competition areas. The responsibility involved examining proposed initiatives and considering their potential to address community needs through practical, inclusive, and sustainable approaches.",
    "During the congress, Enorio also shared reflections from his experiences in youth leadership, community development, and public service. He encouraged student leaders to extend the reach of their initiatives beyond the university and bring their contributions into the wider communities they seek to serve.",
    "The three-day engagement brought together Enorio's experience in community development, youth leadership, and grassroots initiatives with the leadership development and project-building activities of student leaders. His participation contributed to both the learning and assessment components of the congress, from strengthening project implementation skills to evaluating initiatives developed by emerging leaders.",
    "For Subang Philippines, the engagement reflects its continuing commitment to advancing youth leadership beyond organizational participation and toward initiatives that respond to actual community needs. It also underscores the importance of equipping young people not only with the confidence to present ideas, but also with the capacity to implement, evaluate, and sustain projects that create meaningful community impact.",
    "Through its work in community development, environmental sustainability, and youth engagement, Subang Philippines continues to advocate for leadership that translates ideas into meaningful action and community-centered solutions."
  ],
  image: "/assets/press/peter-enorio-cnu-leaders-congress-leadcon-2026.jpg",
  category: "Youth Leadership & Participation",
  partner: "Cebu Normal University Main Campus Supreme Student Council (CNU Main-SSC)"
},
{
  slug: "peter-enorio-graduates-agridam-national-graduation-ilocos-norte-2026",
  type: "Volunteer Story",
  title: "Subang Philippines Executive President Graduates from AGRIDAM National Program in Ilocos Norte",
  date: "November 25, 2026",
  dateValue: "2026-11-25",
  excerpt: "Subang Philippines Executive President Peter John C. Enorio joined 1,760 young leaders and youth organization members from across the Philippines who graduated from AGRIDAM during the national graduation ceremony in Laoag City, Ilocos Norte.",
  body: [
    "Subang Philippines Executive President Peter John C. Enorio joined 1,760 young leaders and members of youth organizations from Luzon, Visayas, and Mindanao who graduated from the Agent for Risk and Damage Management (AGRIDAM) during the National Graduation Ceremony held on November 25, 2026, at the Ilocos Norte Centennial Arena in Laoag City, Ilocos Norte. The ceremony recognized the graduates' commitment to advancing disaster preparedness and community resilience, highlighting the role of young people as active partners in disaster risk reduction and management (DRRM).",
    "The national ceremony was organized by the National Youth Commission (NYC) in partnership with the Office of Civil Defense (OCD), Office of the Presidential Assistant for Northern Luzon (OPANL), Commission on Higher Education (CHED), and Technical Education and Skills Development Authority (TESDA). Through this interagency collaboration, AGRIDAM seeks to equip young people with essential disaster risk and damage management competencies and strengthen their participation in building safer and more resilient communities.",
    "Enorio's graduation followed his participation in the three-day AGRIDAM training held on July 21–23, 2026, in Dumaguete City, Negros Oriental. Organized by the NYC and co-implemented by the Department of National Defense - Office of Civil Defense (DND-OCD), the training gathered young leaders from across the Visayas under the theme, \"Empowering the Youth for Generational Resilience.\"",
    "The training focused on Community-Based Disaster Risk Reduction and Management (CBDRRM), covering essential concepts and practices in preparedness, risk reduction, and community resilience. It emphasized the importance of developing young leaders who can help their communities anticipate, prepare for, and respond to disaster risks.",
    "During the national graduation ceremony, NYC Chairperson and CEO Undersecretary Joseph Francisco \"Jeff\" R. Ortega underscored the importance of interagency collaboration in strengthening disaster preparedness. NYC Commissioner-at-Large Assistant Secretary Gervy James N. Gumarit also highlighted AGRIDAM's role in equipping participants with essential disaster risk and damage management competencies.",
    "In his keynote message, delivered through Undersecretary Harold N. Cabreros, National Defense Secretary Gilberto \"Gibo\" Teodoro emphasized preparedness, responsibility, and collective action, encouraging graduates to translate their learnings into meaningful community service. The ceremony also featured the formal conferment of graduates and messages from graduate representatives across Luzon, Visayas, and Mindanao.",
    "For Subang Philippines, Enorio's graduation adds to the organization's continuing efforts to strengthen its leadership and volunteer network through relevant learning opportunities. His additional knowledge and strengthened understanding of community-based disaster risk reduction and management can contribute to the organization's ongoing programs, initiatives, and advocacy for community preparedness and resilience.",
    "Through its community-based initiatives and development programs, Subang Philippines continues to pursue its mission of transforming communities into safer, equitable, sustainable, and resilient communities. The organization recognizes that resilience requires sustained investment in knowledge, preparedness, local leadership, and meaningful community participation, particularly at the grassroots level.",
    "As an AGRIDAM graduate, Enorio carries forward the responsibility of translating what he has learned into meaningful action, supporting efforts that enable young people and communities to become more informed, prepared, and resilient in the face of disaster risks."
  ],
  image: "/assets/stories/peter-enorio-agridam-national-graduation-ilocos-norte-2026.jpg",
  category: "Climate & Disaster Resilience",
  partner: "National Youth Commission (NYC); Office of Civil Defense (OCD); Office of the Presidential Assistant for Northern Luzon (OPANL); Commission on Higher Education (CHED); Technical Education and Skills Development Authority (TESDA)"
},
{
  slug: "subang-leaders-resource-speakers-youth-good-governance-training-siquijor-2026",
  type: "Press Release",
  title: "Subang Philippines Leaders Share Perspectives on Governance at Siquijor Youth Leadership Training",
  date: "December 5, 2026",
  dateValue: "2026-12-05",
  excerpt: "Subang Philippines Executive President Peter John C. Enorio and Executive Vice President Dyn Michael M. Lozana served as resource speakers during the Municipality of Siquijor's Leadership Training on Youth on Good Governance.",
  body: [
    "Subang Philippines Executive President Peter John C. Enorio and Executive Vice President Dyn Michael M. Lozana shared their perspectives on governance and youth leadership during the Leadership Training on Youth on Good Governance organized by the Local Youth Development Office (LYDO) of the Municipality of Siquijor on December 5, 2026, at Adyo Cove Beach Resort, Barangay Tambisan, Siquijor.",
    "The training gathered members of the Local Youth Development Council (LYDC), student leaders, and representatives of various youth organizations to strengthen their understanding of good governance and their roles in community and organizational leadership.",
    "Lozana opened the discussions with his session, Government vs. Governance, exploring the distinction between government as an institution and governance as the broader process through which decisions are made, implemented, and carried out with the participation of different stakeholders. He highlighted shared responsibility, institutional processes, and citizen participation as important elements of effective governance.",
    "Enorio followed with a session on the Eight Pillars of Good Governance, discussing the principles and practices that enable institutions and organizations to become more transparent, inclusive, responsive, and accountable. Drawing from his experience in grassroots leadership, volunteerism, and community development, he connected these principles to the everyday responsibilities of young leaders, particularly in organizational management, collective decision-making, and community service.",
    "He emphasized that leadership extends beyond positions and titles, underscoring the importance of integrity, meaningful participation, responsible decision-making, and placing the interests of the communities they serve at the center of their initiatives.",
    "Together, the sessions offered complementary perspectives on governance, connecting its institutional foundations with the practical responsibilities of young people participating in community affairs and organizational leadership. The discussions reinforced that good governance is not confined to public institutions but is also reflected in how leaders and organizations make decisions, exercise responsibility, and serve others.",
    "The training forms part of the Local Government Unit of Siquijor's efforts to strengthen the capacities of young leaders and encourage informed, responsible, and meaningful participation in local governance.",
    "Through the engagement, Subang Philippines reaffirmed its commitment to youth development, civic participation, and community-centered leadership. The organization continues to support initiatives that equip young people with the knowledge, values, and practical competencies needed to contribute to inclusive and sustainable communities.",
    "Good governance begins not only with the institutions we build, but also with the values and responsibilities we practice as leaders."
  ],
  image: "/assets/press/subang-leaders-youth-good-governance-training-siquijor-2026.jpg",
  category: "Youth Leadership & Participation",
  partner: "Local Youth Development Office (LYDO), Municipality of Siquijor"
},
{
  slug: "subang-siquijor-dole-project-angel-tree-childrens-welfare-san-juan-2026",
  type: "Project Story",
  title: "Subang - Province of Siquijor Joins DOLE in Promoting Children's Welfare Through Project Angel Tree",
  date: "November 24, 2026",
  dateValue: "2026-11-24",
  excerpt: "Subang - Province of Siquijor joined the Department of Labor and Employment in Project Angel Tree, a National Children's Month initiative providing child laborers with opportunities for learning, recreation, and community support.",
  body: [
    "Subang - Province of Siquijor joined the Department of Labor and Employment (DOLE) in promoting children's welfare through Project Angel Tree, a whole-day initiative held on November 24, 2026, at the Capilay Gymnasium in San Juan, Siquijor. Conducted in celebration of National Children's Month, the activity brought together government partners, private sector sponsors, and volunteers to provide children with a day of learning, recreation, and care.",
    "Invited by DOLE to participate in the initiative, Subang - Province of Siquijor, headed by Provincial Director Rachel A. Gulahab, extended support through volunteer participation and engagement in the activities prepared for the children. The organization's involvement provided an opportunity to contribute to a collaborative effort centered on children's well-being, development, and protection.",
    "The program featured learning sessions, interactive games, and other activities designed to make the experience both educational and enjoyable. The children also received kits as a gesture of encouragement and support, reinforcing the importance of creating opportunities for them to learn, play, and experience care within their communities.",
    "The initiative was supported by the San Juan Association of Resorts and Restaurants and Coco Grove Beach Resort, whose sponsorship helped make the activity possible. Their participation demonstrated the value of collaboration among government institutions, private organizations, and community volunteers in extending assistance to children and other vulnerable sectors.",
    "Project Angel Tree is part of DOLE's Child Labor Prevention and Elimination Program (CLPEP). Through the initiative, sponsors and benefactors, referred to as angels, are mobilized to provide assistance and services to child laborers and their families.",
    "Through its participation, Subang - Province of Siquijor recognizes that protecting children's welfare is a shared responsibility that calls for sustained cooperation among institutions and communities. By supporting programs led by partner agencies and contributing through volunteerism, Subang continues to create meaningful opportunities for children to grow, learn, dream, and thrive."
  ],
  image: "/assets/stories/subang-siquijor-dole-project-angel-tree-childrens-welfare-san-juan-2026.jpg",
  category: "Community Development",
  partner: "Department of Labor and Employment (DOLE); San Juan Association of Resorts and Restaurants; Coco Grove Beach Resort"
},
{
  slug: "subang-lazi-childrens-month-outreach-creativity-learning-sitio-canggaya-2026",
  type: "Project Story",
  title: "Subang - Municipality of Lazi Brings Creativity, Learning, and Joy to Children in Sitio Canggaya",
  date: "November 30, 2026",
  dateValue: "2026-11-30",
  excerpt: "Children in Sitio Canggaya, Barangay Canggomantong, Lazi, enjoyed an afternoon of creative activities, interactive games, and meaningful lessons on gratitude, respect, and kindness through a community outreach initiative for National Children's Month 2026.",
  body: [
    "Children in Sitio Canggaya, Barangay Canggomantong, Lazi, Siquijor, spent an afternoon of creativity, fun, and meaningful learning as Subang - Municipality of Lazi conducted a community outreach initiative on November 30, 2026, in celebration of National Children's Month.",
    "The activity featured an inspirational talk by Ms. Jusie Ann Monding, who reminded the children that their real-life superheroes are often found within their own families. She highlighted the importance of love, gratitude, respect, good manners, and kindness, encouraging the children to appreciate the people who care for, support, and guide them as they grow.",
    "The children also participated in arts and crafts activities and interactive games that encouraged creativity, teamwork, and friendship. These activities provided opportunities for self-expression, interaction, and learning through play, while allowing the children to build connections and create joyful memories with their fellow participants.",
    "The initiative was spearheaded by Divine B. Sucuano, Human Resource Officer I of Subang - Siquijor, and Nino Sierras, Director of Community Affairs, together with Ylaiza B. Sucuano, Human Resource Director; Janiel Ates, Deputy Director of Lazi; and Jaynard Cruz, Director of Environmental Affairs. The activity also received support from Subang Philippines Executive Vice President Dyn Michael M. Lozana, Vice President for Community Affairs John Blair More J. Omandam, and Ms. Angelie C. Yap.",
    "Subang - Municipality of Lazi extends its heartfelt gratitude to Ms. Ethel Rena B. Tayros of the Local Youth Development Office (LYDO) of Lazi and Hon. Phil Moore D. Largo, Municipal Mayor of Lazi, for sponsoring the art materials provided to the children. Appreciation is likewise extended to Hon. Joseph Lingo-lingo, Barangay Captain, Hon. Francis Jule Ates, SK Chairperson of Barangay Canggomantong, the Lazi Municipal Police Station, and all individuals who generously contributed to making the activity possible.",
    "Through this initiative in Sitio Canggaya, Subang - Municipality of Lazi continues to advance community service and youth volunteerism by bringing opportunities for learning, creativity, and connection closer to children in local communities. The activity recognizes that every child deserves to feel loved, valued, and appreciated, while nurturing the values and relationships that contribute to more caring and supportive communities."
  ],
  image: "/assets/stories/subang-lazi-childrens-month-outreach-creativity-learning-sitio-canggaya-2026.jpg",
  category: "Community Development",
  partner: "Local Youth Development Office (LYDO) of Lazi; Municipal Government of Lazi; Barangay Council of Canggomantong; Sangguniang Kabataan of Canggomantong; Lazi Municipal Police Station"
},
{
  slug: "project-happiyas-values-formation-childrens-month-poblacion-sur-maria-2026",
  type: "Project Story",
  title: "Subang - Municipality of Maria Promotes Kindness and Cooperation Among Children Through Project HappiYas",
  date: "November 30, 2026",
  dateValue: "2026-11-30",
  excerpt: "Through interactive games and values-centered activities, Project HappiYas brought children in Barangay Poblacion Sur, Maria, together to learn about kindness, sharing, cooperation, and respect in celebration of National Children's Month 2026.",
  body: [
    "Subang - Municipality of Maria brought joy, friendship, and meaningful lessons to children in Barangay Poblacion Sur, Maria, through Project HappiYas on November 30, 2026. Implemented under the Kauban Mo Project as part of the celebration of National Children's Month 2026, the activity used interactive games and engaging activities to encourage children to embrace kindness, sharing, cooperation, and respect.",
    "Spearheaded by Provincial Director Rachel A. Gulahab and Municipal Director Martin Jacob P. Miñao, together with the local volunteer team, the initiative provided children with an opportunity to learn and interact in a welcoming community environment. Through play and shared experiences, the activities introduced simple yet meaningful values that children can practice in their everyday interactions.",
    "Beyond the fun and laughter, Project HappiYas emphasized the importance of helping others, respecting one another, and working together. These lessons reinforced how positive values and social relationships can be nurtured through accessible, community-based activities that encourage children's participation and development.",
    "The program concluded with a snack-sharing session, allowing the children and volunteers to enjoy a moment of fellowship and connection. This simple gathering further highlighted the importance of sharing and building relationships within the community.",
    "Subang - Municipality of Maria extends its heartfelt gratitude to the Local Government Unit of Maria, through the Office of the Municipal Mayor, for its financial assistance. The team also acknowledges Barangay Captain Hon. Steff Aidan Daug and the Barangay Council of Poblacion Sur for their warm accommodation and support, as well as the local volunteers and everyone who contributed to making the initiative possible.",
    "Through Project HappiYas, Subang - Municipality of Maria continues to promote meaningful community engagement and youth volunteerism. By creating opportunities for children to learn, participate, and practice kindness, cooperation, and respect, the initiative contributes to nurturing more caring, inclusive, and united communities.",
    "The activity reflects the value of starting community development at an early age, recognizing that the values children learn and practice today can help shape how they relate to others and contribute to their communities as they grow."
  ],
  image: "/assets/stories/project-happiyas-values-formation-childrens-month-poblacion-sur-maria-2026.jpg",
  category: "Community Development",
  partner: "Kauban Mo Project; Local Government Unit of Maria; Barangay Council of Poblacion Sur"
},
{
  slug: "pahalipay-childrens-month-love-joy-hope-canggomantong-lazi-2026",
  type: "Project Story",
  title: "Subang - Municipality of Lazi Brings Love, Joy, and Hope to Children Through Pahalipay in Barangay Canggomantong",
  date: "November 28, 2026",
  dateValue: "2026-11-28",
  excerpt: "Through storytelling, arts and crafts, interactive games, and fellowship, Subang - Municipality of Lazi celebrated National Children's Month with children in Barangay Canggomantong through Pahalipay: A Celebration of Love, Joy, and Hope for the Children.",
  body: [
    "In celebration of National Children's Month 2026, Subang - Municipality of Lazi brought an afternoon of storytelling, creativity, laughter, and fellowship to children in Barangay Canggomantong, Lazi, Siquijor, through Pahalipay: A Celebration of Love, Joy, and Hope for the Children on November 28, 2026. The outreach initiative created a welcoming space where children could learn, play, express their creativity, and build meaningful connections with fellow children and volunteers.",
    "Rooted in the belief that every child deserves to feel loved, valued, and cared for, the activity featured a series of interactive and creative sessions designed to encourage positive social interaction, imagination, self-confidence, and a sense of belonging among the young participants.",
    "One of the highlights was Kwentong Aral: Learning Through Stories, an engaging storytelling session that introduced children to lessons about love, hope, and joy. This was followed by an interactive icebreaker featuring action songs, dances, and games that encouraged participation and helped create an atmosphere of excitement and camaraderie.",
    "Children also participated in the Arts and Crafts Activity, where they explored their creativity and imagination through hands-on artistic activities using the materials provided. The afternoon continued with Play & Laugh Games and Sweet Treat Snack Time, giving children and volunteers opportunities to share laughter, food, and memorable moments together.",
    "The initiative was spearheaded by Ylaiza B. Sucuano, Human Resource Director of Subang - Siquijor, and Hellary C. Layno, Executive Secretary of Subang - Siquijor, together with Rose Jean C. Baldecasa, Municipal Director of Lazi; Janiel Ates, Deputy Director of Lazi; and volunteer Jarrale G. Jaralve. Their collaborative efforts contributed to the preparation and implementation of the activity.",
    "The outreach was also graced by Subang Philippines Executive Vice President Dyn Michael M. Lozana and Vice President for Community Affairs John Blair More J. Omandam, who extended their support to the initiative.",
    "Subang - Municipality of Lazi extends its sincere appreciation to Ms. Ethel Rena B. Tayros of the Local Youth Development Office (LYDO) of Lazi and Hon. Phil Moore D. Largo, Municipal Mayor of Lazi, for their support and generous sponsorship of the art materials provided to the children. The organization likewise acknowledges Hon. Joseph Lingo-lingo, Barangay Captain of Canggomantong, for his cooperation and support in making the activity possible.",
    "The team also recognizes Hon. Francis Jule Ates, Sangguniang Kabataan Chairperson of Barangay Canggomantong, for his assistance and permission to conduct the outreach within the barangay, as well as the Lazi Municipal Police Station for its cooperation in supporting the safe and orderly conduct of the program. Appreciation is also extended to the individuals and sponsors whose contributions helped bring the initiative to fruition.",
    "At the heart of Pahalipay was the dedication of Subang's local volunteers, whose teamwork, time, and commitment brought the activities to life. Their collective effort reflected the value of youth leadership and volunteerism in responding to community needs and creating opportunities for children to experience care, inclusion, and meaningful participation.",
    "Through Pahalipay, Subang - Municipality of Lazi continues to promote children's well-being, creative expression, and accessible learning opportunities within local communities. By bringing together volunteers, community leaders, and local partners, the initiative contributes to building supportive and inclusive environments where children can learn, connect, and grow.",
    "Sometimes, meaningful community service begins with a story, a shared game, a piece of art, or the simple willingness to show up for others. Through Pahalipay, Subang reaffirms that every child deserves to experience love, encouragement, and the opportunity to feel that they matter."
  ],
  image: "/assets/stories/pahalipay-childrens-month-love-joy-hope-canggomantong-lazi-2026.jpg",
  category: "Community Development",
  partner: "Local Youth Development Office (LYDO) of Lazi; Municipal Government of Lazi; Barangay Council of Canggomantong; Sangguniang Kabataan of Canggomantong; Lazi Municipal Police Station"
},
{
  slug: "project-pahalipay-childrens-month-community-outreach-ytaya-lazi-2026",
  type: "Project Story",
  title: "Subang - Municipality of Lazi Brings Joy and Community Support to Children Through Project Pahalipay",
  date: "November 28, 2026",
  dateValue: "2026-11-28",
  excerpt: "Project Pahalipay brought children in Barangay Ytaya, Lazi, together for an afternoon of games, fellowship, and the distribution of school supplies, snacks, and art materials in celebration of National Children's Month 2026.",
  body: [
    "Subang - Municipality of Lazi brought joy, encouragement, and meaningful community support to children in Barangay Ytaya through Project Pahalipay on November 28, 2026, as part of the celebration of National Children's Month 2026. Named after the Bisaya word “pahalipay,” meaning to bring happiness, the half-day outreach initiative gathered children for an afternoon of interactive games, fellowship, and the distribution of snacks, school supplies, and art materials.",
    "The program began with engaging games and group activities facilitated by Subang volunteers, encouraging children to participate, interact, and build friendships in a welcoming and inclusive environment. The activities provided opportunities for the young participants to enjoy themselves, express their enthusiasm, and connect with fellow children and volunteers.",
    "The celebration continued with the distribution of snacks and gifts, including school and art supplies intended to support the children's learning and creativity. These simple yet meaningful contributions highlighted the importance of community-driven initiatives in extending support to children and providing opportunities for their continued growth and development.",
    "Subang - Municipality of Lazi extends its gratitude to Ms. Ethel Rena B. Tayros of the Local Youth Development Office (LYDO) of Lazi and Hon. Phil Moore D. Largo, Municipal Mayor of Lazi, for their support and generous contributions of school and art supplies for the children.",
    "The organization also acknowledges Hon. Alrex John Duran, Barangay Captain of Ytaya, and Sangguniang Kabataan Chairperson Kerwin S. Cuaresma for their warm welcome, cooperation, and assistance in ensuring the implementation of the activity.",
    "Through Project Pahalipay, Subang - Municipality of Lazi continues to demonstrate how youth volunteerism can create meaningful experiences through simple acts of service. By bringing recreational activities, educational materials, and community support closer to children, the initiative contributes to their well-being and development while strengthening relationships among local volunteers, families, and community partners.",
    "The initiative also supports the broader goals of inclusive community development by recognizing children's right to opportunities for learning, participation, and a supportive environment. Through the collective efforts of volunteers and local partners, Project Pahalipay reflects the importance of nurturing communities where children feel valued, encouraged, and supported."
  ],
  image: "/assets/stories/project-pahalipay-childrens-month-community-outreach-ytaya-lazi-2026.jpg",
  category: "Community Development",
  partner: "Local Youth Development Office (LYDO) of Lazi; Municipal Government of Lazi; Barangay Council of Ytaya; Sangguniang Kabataan of Ytaya"
},
{
  slug: "subang-executive-president-challenges-student-leaders-lead-beyond-organizational-positions-2026",
  type: "Press Release",
  title: "Subang Philippines Executive President Challenges Student Leaders to Lead Beyond Organizational Positions",
  date: "November 5, 2026",
  dateValue: "2026-11-05",
  excerpt: "Subang Philippines Executive President Peter John C. Enorio challenged more than 150 student leaders at Laguna State Polytechnic University - Siniloan Campus to embrace leadership beyond organizational positions through ethical service, community engagement, and sustainable development.",
  body: [
    "Subang Philippines Executive President Peter John C. Enorio brought a message of transformational leadership and sustainable development to more than 150 student leaders during the Ikalawang PAHAYAG of Laguna State Polytechnic University (LSPU) - Siniloan Campus on November 5, 2026. Serving as keynote speaker, Enorio delivered a session titled “Charting the Course Beyond the Organization: Transformational Leadership for Sustainable Development,” encouraging young leaders to look beyond organizational positions and recognize leadership as a continuing responsibility to people, communities, and future generations.",
    "The session explored the distinction between holding a leadership position and genuinely practicing leadership. Enorio emphasized that positions may provide authority and recognition, but meaningful leadership is built through trust, integrity, accountability, and service. He challenged participants to reflect on how they exercise their responsibilities, make decisions, and uphold ethical standards, particularly when doing what is right becomes difficult or unpopular.",
    "Moving beyond the usual concerns of organizational management, the discussion encouraged participants to understand the communities they serve, identify underlying issues, and evaluate the lasting impact of their initiatives. Enorio emphasized that leadership should not be measured solely by the number of activities conducted or outputs produced, but also by the meaningful and sustainable changes these efforts create.",
    "The keynote also examined the relationship between development and environmental responsibility. Drawing from observations of infrastructure and renewable energy developments in Laguna, Enorio encouraged student leaders to critically assess development initiatives by looking at their social and environmental implications, the participation of affected communities, and the accountability of those responsible for implementation. He stressed that renewable energy and infrastructure projects must be evaluated not only through their intended benefits but also through their effects on people, ecosystems, livelihoods, and future generations.",
    "Another key discussion focused on transformational leadership as a means of developing people, strengthening institutions, encouraging critical thinking, and building organizations that can sustain their work beyond the tenure of individual leaders. Through reflective exercises and practical leadership scenarios, participants examined their own leadership practices and identified areas for improvement.",
    "One of the session's activities challenged participants to identify the leadership practices they needed to stop, start, continue, and contribute. This exercise encouraged them to translate personal reflection into concrete commitments and consider how their actions could create value beyond their respective organizations.",
    "Through the keynote session, Enorio underscored that leadership is not defined by the position one occupies, but by the responsibility one accepts and the difference one makes. The discussion encouraged student leaders to become more conscious of their influence, remain accountable to the people they serve, and pursue initiatives that respond to real community needs.",
    "Through opportunities such as this, Subang Philippines continues to advance its commitment to youth leadership and meaningful civic participation, encouraging young people to move beyond positions and become responsible contributors to safer, equitable, sustainable, and resilient communities."
  ],
  image: "/assets/press/subang-executive-president-ikalawang-pahayag-lspu-siniloan-2026.jpg",
  category: "Youth Leadership & Participation",
  partner: "Laguna State Polytechnic University (LSPU) - Siniloan Campus"
},
{
  slug: "kiddie-joy-childrens-month-parol-making-lomangcapan-enrique-villanueva-2026",
  type: "Project Story",
  title: "Subang - Municipality of Enrique Villanueva Brings Children Together Through Kiddie Joy in Barangay Lomangcapan",
  date: "November 21, 2026",
  dateValue: "2026-11-21",
  excerpt: "Through interactive games, creative activities, and a parol-making session, Subang - Municipality of Enrique Villanueva brought children together for an afternoon of fun, friendship, and meaningful fellowship in Barangay Lomangcapan.",
  body: [
    "In celebration of National Children's Month 2026, Subang - Municipality of Enrique Villanueva conducted Kiddie Joy: A Day of Fun and Friendship on November 21, 2026, gathering children in Barangay Lomangcapan for an afternoon of interactive games, creative activities, and meaningful fellowship.",
    "Led by its local volunteer team, the initiative sought to create a safe and welcoming space where children could build friendships, express themselves, explore their creativity, and experience the value of community participation. Beyond recreation, the activity highlighted how simple, thoughtfully prepared initiatives can make community engagement more accessible to children.",
    "One of the highlights was the Parol-Making Activity, where children created their own Christmas lanterns using simple and readily available materials. The hands-on activity allowed participants to explore their creativity while becoming more familiar with a cherished Filipino Christmas tradition. It also demonstrated how meaningful learning experiences can be created without expensive materials or elaborate facilities.",
    "The program concluded with a shared snack time, giving the children and volunteers an opportunity to enjoy one another's company and strengthen the friendships formed throughout the afternoon.",
    "The activity was made possible through the collective effort and dedication of Subang - Municipality of Enrique Villanueva's local volunteers. Their initiative demonstrated how youth volunteerism can create meaningful experiences through simple, community-based efforts that directly engage children and families.",
    "Subang - Municipality of Enrique Villanueva extends its sincere appreciation to Hon. Gerold V. Pal-ing, Vice Mayor of the Municipality of Enrique Villanueva, for the financial sponsorship that supported the procurement of materials, supplies, and other necessities for the activity. The team also acknowledges the Barangay Captain of Lomangcapan and the Barangay Council for their warm reception and support, as well as the personnel of the Enrique Villanueva Municipal Police Station for their assistance and cooperation.",
    "More than a Children's Month activity, Kiddie Joy reflects the value of local initiative, collective action, and community-centered volunteerism. Through opportunities for children to learn, create, play, and connect, Subang - Municipality of Enrique Villanueva continues to bring meaningful activities closer to the communities it serves.",
    "The initiative reinforces a simple yet important reminder: meaningful community service does not always begin with grand programs. Sometimes, it begins with a simple gathering, a handmade parol, a shared snack, and volunteers who choose to make children feel valued."
  ],
  image: "/assets/stories/kiddie-joy-childrens-month-parol-making-lomangcapan-enrique-villanueva-2026.jpg",
  category: "Community Development",
  partner: "Office of the Vice Mayor of Enrique Villanueva; Barangay Council of Lomangcapan; Enrique Villanueva Municipal Police Station"
},
{
  slug: "project-happiyas-environmental-learning-waste-management-sawang-maria-2026",
  type: "Project Story",
  title: "Project HappiYas Brings Environmental Learning and Proper Waste Management to Children in Barangay Sawang, Maria",
  date: "November 21, 2026",
  dateValue: "2026-11-21",
  excerpt: "Through interactive games and creative activities, Project HappiYas introduced children in Barangay Sawang, Maria, to environmental responsibility and proper waste segregation in celebration of National Children's Month 2026.",
  body: [
    "Subang - Municipality of Maria brought environmental awareness, creativity, and meaningful engagement to children in Barangay Sawang through Project HappiYas on November 21, 2026. The initiative, implemented under the Kauban Mo Project, formed part of the organization's efforts to celebrate National Children's Month 2026 through community-based learning and youth volunteerism.",
    "Led by its local volunteer team, the activity featured interactive games and creative activities designed to make learning enjoyable and accessible to children while encouraging friendship, participation, and environmental responsibility.",
    "One of the highlights was “Dula-Dula sa Basura,” an interactive learning activity that introduced children to the proper identification and segregation of biodegradable and non-biodegradable waste. Through play, participants learned the importance of proper waste disposal and how irresponsible waste management can affect community cleanliness and public health.",
    "The activity concluded with a shared snack time, giving the children and volunteers an opportunity to connect, strengthen friendships, and enjoy a meaningful afternoon together.",
    "Subang - Municipality of Maria extends its appreciation to Municipal Mayor Hon. Roselyn Asok for her financial assistance and support in making the initiative possible. The team also acknowledges Barangay Captain Hon. Regie Lorejo and the entire Barangay Council of Sawang for their warm welcome and cooperation.",
    "Through Project HappiYas, Subang - Municipality of Maria continues to bring learning beyond the classroom and closer to children in local communities. By integrating environmental education with creative and participatory activities, the initiative encourages children to become more responsible, informed, and socially aware members of their communities.",
    "The activity also reflects the continuing commitment of Subang Philippines to strengthen local volunteerism, build community partnerships, and create meaningful opportunities for children to learn, connect, and grow."
  ],
  image: "/assets/stories/project-happiyas-environmental-learning-waste-management-sawang-maria-2026.jpg",
  category: "Education & Capacity Building",
  partner: "Kauban Mo Project; Municipal Government of Maria; Barangay Council of Sawang"
},
{
  slug: "project-kalinga-childrens-rights-welfare-candanay-sur-siquijor-2026",
  type: "Project Story",
  title: "Subang - Municipality of Siquijor Upholds Children's Rights and Welfare Through Project KALINGA in Candanay Sur",
  date: "November 22, 2026",
  dateValue: "2026-11-22",
  excerpt: "In celebration of National Children's Month 2026, Subang - Municipality of Siquijor conducted Project KALINGA in Barangay Candanay Sur, bringing children together through activities promoting their rights, welfare, safety, and well-being.",
  body: [
    "In celebration of National Children's Month 2026, Subang - Municipality of Siquijor successfully conducted Project KALINGA (Kabataan Alagaan, Lingapin at Gabayan) on November 22, 2026, in Barangay Candanay Sur, Siquijor, Siquijor. The initiative provided children with an opportunity to learn, participate, and engage in activities centered on their rights, welfare, and protection.",
    "Anchored on this year's National Children's Month theme, “Manindigan! Tumugon at Kumalinga: Sa Batang Handa, Ligtas ang Bansa,” the activity featured storytelling, arts and crafts, interactive games, and an educational discussion designed to make learning about children's rights accessible and engaging.",
    "Representatives of the Siquijor Municipal Police Station (SMPS) facilitated an educational discussion on children's rights, safety, and protection, sharing relevant information to help the children better understand their rights and the importance of keeping themselves safe.",
    "The activity was led by Team Leader Roel L. Dagohoy, together with volunteers Venice Dawn D. Girasol, Jellian Macadildig, Shem Israel Losdoc, Joshua Hinojales, Precious Lorraine P. Rosario, Czarina Mae J. Dela Pena, Stella Elaine C. Maglinte, Angel S. Dela Pena, and Laiza B. Sucuano.",
    "Subang Philippines Executive President Peter John C. Enorio and Vice President for Community Affairs John Blair More J. Omandam also attended and extended their support to the implementation of the initiative.",
    "The activity was supported by the Office of Board Member Brylle Deeiah T. Quio and PPSK President Christian Ian B. Cariño. Subang - Municipality of Siquijor also extends its appreciation to the Barangay Council of Candanay Sur, represented by SK Chairperson Alexis Adan and Councilor Junnah Marie L. Elnar, for their assistance throughout the activity.",
    "The gathering concluded with a shared meal, providing an opportunity for the children, volunteers, and community partners to connect and celebrate the importance of creating safe, caring, and supportive spaces for every child.",
    "Through Project KALINGA, Subang - Municipality of Siquijor continues to promote children's rights and welfare through community-based learning and meaningful youth volunteerism, recognizing that protecting children requires the shared commitment of families, communities, and institutions."
  ],
  image: "/assets/stories/project-kalinga-childrens-rights-candanay-sur-siquijor-2026.jpg",
  category: "Youth Leadership & Participation",
  partner: "Office of Board Member Brylle Deeiah T. Quio; PPSK President Christian Ian B. Cariño; Barangay Council of Candanay Sur; Siquijor Municipal Police Station"
},
  {
  slug: "project-happiyas-environmental-learning-youth-volunteerism-logucan-maria-2026",
  type: "Project Story",
  title: "Project HappiYas Promotes Environmental Learning and Youth Volunteerism in Barangay Logucan, Maria",
  date: "November 14, 2026",
  dateValue: "2026-11-14",
  excerpt: "Subang - Province of Siquijor brought environmental learning, creative activities, and community fellowship to children in Barangay Logucan, Maria, through Project HappiYas under the Kauban Mo Project.",
  body: [
    "Subang - Province of Siquijor implemented Project HappiYas on November 14, 2026, in Barangay Logucan, Maria, bringing together local children for a day of environmental learning, creative engagement, and fellowship. The activity featured an environmental stewardship discussion, arts and crafts workshops, interactive games, and a community outreach component.",
    "Project HappiYas was conducted under the Kauban Mo Project, spearheaded by Subang Philippines Executive Vice President Dyn Michael M. Lozana. The November 14 implementation was led by Rachel Gulahab, Director of Subang - Province of Siquijor, as part of the initiative's efforts to extend community-based activities across the province, encourage youth volunteerism, and strengthen local participation.",
    "During the program, volunteers introduced participants to responsible environmental practices through the 3Rs: reduce, reuse, and recycle. The children then took part in hands-on craft activities and group games, while meals were provided to all participants. These activities created opportunities for children to learn, express their creativity, build friendships, and engage with their community in a welcoming environment.",
    "Subang - Province of Siquijor extends its sincere appreciation to the Barangay Council of Logucan, Maria, for its support and gracious reception of the volunteers. The organization also recognizes the parents and children whose participation contributed to the implementation of the activity.",
    "Through Project HappiYas, Subang - Province of Siquijor continues to bring volunteerism closer to local communities by creating opportunities for young people to share their time, skills, and resources in service of others. As part of the Kauban Mo Project, the initiative demonstrates how community outreach can support children's learning, encourage environmental responsibility, and strengthen meaningful participation at the barangay level."
  ],
  image: "/assets/stories/project-happiyas-environmental-learning-logucan-maria-2026.jpg",
  category: "Community Development",
  partner: "Kauban Mo Project; Barangay Council of Logucan, Maria"
},
  {
  slug: "subang-golden-bamboo-propagation-activity-san-juan-siquijor-2026",
  type: "Project Story",
  title: "Subang Philippines Leads Golden Bamboo Propagation Activity in San Juan, Siquijor",
  date: "November 19, 2026",
  dateValue: "2026-11-19",
  excerpt: "Subang Philippines conducted a hands-on golden bamboo propagation activity in Cansayang, San Juan, Siquijor, providing Province of Siquijor volunteers with practical experience in plant propagation and environmental stewardship.",
  body: [
    "Subang Philippines spearheaded a hands-on golden bamboo (Bambusa vulgaris 'Vittata') propagation activity on November 19, 2026, in Cansayang, San Juan, Siquijor. The initiative engaged volunteers from Subang - Province of Siquijor in practical environmental education and community-based ecological action.",
    "Led by Subang Philippines Executive President Peter John C. Enorio, the activity involved volunteers Joshua Hinojales, Jellian Macadildig, Venice Dawn D. Girasol, Shem Israel Losdoc, and Roel L. Dagohoy. Through culm cutting propagation, the participants gained firsthand experience in preparing and propagating bamboo planting materials while developing practical knowledge and skills in plant propagation.",
    "Beyond the technical activity, the initiative provided an opportunity for volunteers to learn more about bamboo cultivation and its potential contributions to environmental sustainability. The experience also encouraged greater appreciation of practical, community-level participation in environmental initiatives.",
    "Subang Philippines extends its sincere appreciation to Mr. Joshua Hinojales for generously providing the planting materials and propagation site, as well as for his invaluable assistance in making the activity possible.",
    "Conducted in line with the 2026 Climate Change Consciousness Week and the observance of November as National Environmental Awareness Month, the activity reinforces Subang Philippines' commitment to advancing environmental awareness through meaningful, community-driven initiatives.",
    "Through practical learning and volunteer engagement, Subang Philippines continues to encourage communities, particularly young people, to take an active role in environmental stewardship and in building safer, more sustainable, and climate-resilient communities."
  ],
  image: "/assets/stories/subang-golden-bamboo-propagation-san-juan-siquijor-2026.jpg",
  category: "Environmental Sustainability"
},
  {
  slug: "peter-enorio-selected-oxford-international-executive-training-sustainable-economy-2026",
  type: "Volunteer Story",
  title: "Subang Philippines Executive President Selected for Oxford-Hosted International Executive Training on Sustainable Economy",
  date: "November 4, 2026",
  dateValue: "2026-11-05",
  excerpt: "Peter John C. Enorio, Executive President of Subang Philippines and a Fellow of the pioneering SIBOL Cohort of the DAP BAGANI Rising Leaders Development Program, has been selected as one of 20 participants in an Oxford-hosted international executive training programme on sustainable economy.",
  body: [
    "Peter John C. Enorio, Executive President of Subang Philippines, has been selected as one of 20 participants in the BAGANI International Learning Immersion (ILI), earning an opportunity to attend an online executive training programme hosted by the University of Oxford.",
    "Titled Future-Proofing Business and the Economy, the programme is delivered by the Smith School of Enterprise and the Environment (SSEE) under the University of Oxford's School of Geography and the Environment, in partnership with the United Nations Partnership for Action on Green Economy (UN-PAGE).",
    "Enorio's selection recognizes his performance and contributions throughout the Development Academy of the Philippines (DAP) BAGANI Rising Leaders Development Program, where he is part of the pioneering SIBOL Cohort. The International Learning Immersion provides selected participants with an opportunity to engage in further executive learning through an international academic programme.",
    "The executive training programme aims to equip emerging public leaders with knowledge and tools to navigate global economic and environmental transformations. Its curriculum covers global policy developments, scenario forecasting, technological and environmental drivers of change, and strategies for building competitive, resilient, and inclusive economies as countries transition toward a green economy.",
    "As Executive President of Subang Philippines, Enorio leads a youth-led movement advancing environmental protection, community innovation, and sustainable development. The organization implements initiatives in ecosystem restoration, sustainable agriculture, climate and disaster resilience, and youth participation in community development.",
    "His selection into the BAGANI International Learning Immersion marks another opportunity to deepen his understanding of sustainable economic transitions and strengthen the connection between leadership development, environmental responsibility, and community-based action."
  ],
  image: "/assets/stories/peter-enorio-oxford-bagani-international-learning-immersion-2026.jpg",
  category: "Youth Leadership & Participation",
  partner: "Development Academy of the Philippines (DAP); University of Oxford - Smith School of Enterprise and the Environment; United Nations Partnership for Action on Green Economy (UN-PAGE)"
},
  {
  slug: "project-resilient-mental-health-awareness-suicide-prevention-lnas-2026",
  type: "Project Story",
  title: "Project Resilient Advances Mental Health Awareness and Suicide Prevention at Lazi National Agricultural School",
  date: "October 30, 2026",
  dateValue: "2026-10-30",
  excerpt: "Project Resilient brought mental health awareness, suicide prevention education, and practical coping strategies to Grade 9 students of Lazi National Agricultural School in Siquijor.",
  body: [
    "Grade 9 students of Lazi National Agricultural School (LNAS) participated in a mental health awareness and suicide prevention activity under Project Resilient on October 30, 2026. Carrying the theme You Matter: Building Hope, Strengthening Connections, and Promoting Mental Wellness, the activity brought together students, resource persons, and partner organizations to strengthen conversations on emotional well-being, resilience, and help-seeking.",
    "The program opened with welcome remarks from Hon. Myrna B. Ondo, Municipal Councilor of Lazi, followed by a message from Anna Rose M. Cabasag, School Principal of LNAS. The opening program also introduced Project Resilient and its objectives, setting the direction for the day's activities.",
    "Participants then took part in a mental health awareness session and film showing facilitated by Subang - Province of Siquijor. The session explored stress, anxiety, emotional struggles, and common misconceptions about mental health.",
    "The morning discussions featured Brycth Dhaira D. Tumarong, Registered Psychometrician, who discussed Understanding Mental Health and Emotional Well-Being, and Felice T. Basong, Registered Psychometrician and Registered Psychologist, who served as resource person for Suicide Prevention, Warning Signs, and Safe Intervention. The sessions highlighted the importance of understanding mental health, recognizing warning signs, and responding to individuals experiencing emotional distress with empathy and appropriate support.",
    "In the afternoon, Peter John C. Enorio, Executive President of Subang Philippines, served as the resource speaker for Stress Management, Mindfulness, and Coping Skills, together with Subang - Province of Siquijor. The session introduced practical strategies for managing stress, developing healthy coping mechanisms, and cultivating mindfulness when navigating everyday challenges.",
    "The learning sessions concluded with a Help-Seeking and Mental Health Referral Orientation facilitated by DepEd Siquijor, with Ma'am Ciarra Gwynn Jimenez as resource person. The orientation emphasized the importance of reaching out to trusted individuals, understanding available mental health referral pathways, and accessing appropriate support when needed.",
    "The program also featured the Gratitude Wall and You Matter Message Campaign, alongside Move for Mental Wellness. These activities provided participants opportunities to express encouragement, strengthen connections, and reinforce the importance of care and support within the school community.",
    "Project Resilient is spearheaded by the Office of Board Member Brylle Deeiah T. Quio in collaboration with the Department of Education (DepEd) Siquijor, Subang Philippines, and Subang - Province of Siquijor. The initiative brings together local leadership, education partners, and youth volunteers to promote mental health awareness and suicide prevention among young people in the province.",
    "Following its activities at Enrique Villanueva National High School and Lazi National Agricultural School, Project Resilient continues its commitment to building more informed, compassionate, and supportive school communities across the Province of Siquijor. Its message remains clear: every young person matters, emotional struggles deserve to be heard with compassion, and asking for help is a meaningful step toward well-being."
  ],
  image: "/assets/stories/project-resilient-lnas-mental-health-awareness-2026.jpg",
  category: "Education & Capacity Building",
  partner: "Office of Board Member Brylle Deeiah T. Quio; Department of Education (DepEd) Siquijor; Subang Philippines; Subang - Province of Siquijor"
},
  {
  slug: "project-resilient-mental-health-awareness-suicide-prevention-evnhs-2026",
  type: "Project Story",
  title: "Project Resilient Promotes Mental Health Awareness and Suicide Prevention at Enrique Villanueva National High School",
  date: "October 26, 2026",
  dateValue: "2026-10-26",
  excerpt: "Project Resilient brought mental health awareness, suicide prevention education, and practical coping strategies to Senior High School students at Enrique Villanueva National High School in Siquijor.",
  body: [
    "Senior High School students of Enrique Villanueva National High School (EVNHS) participated in a mental health awareness and suicide prevention activity under Project Resilient on October 26, 2026. Held under the theme You Matter: Building Hope, Strengthening Connections, and Promoting Mental Wellness, the activity brought together students, educators, resource persons, and partner organizations to promote emotional well-being, resilience, and help-seeking among young people.",
    "The program opened with welcome remarks from Dr. Angie T. Manginsay, delivered on behalf of the Department of Education - Division of Siquijor. Participants then took part in a mental health awareness session and film showing organized by Subang - Province of Siquijor, exploring stress, anxiety, emotional struggles, and common misconceptions about mental health.",
    "The morning sessions covered Understanding Mental Health and Emotional Well-Being and Suicide Prevention, Warning Signs, and Safe Intervention. Resource persons Brycth Dhaira D. Tumarong and Hon. Brylle Deeiah T. Quio discussed the importance of recognizing warning signs, responding with empathy, and encouraging individuals experiencing emotional distress to seek appropriate support.",
    "In the afternoon, Peter John C. Enorio, Executive President of Subang Philippines, served as the resource speaker for Stress Management, Mindfulness, and Coping Skills. The session introduced practical approaches to managing stress, practicing mindfulness, and developing healthier coping strategies that young people can apply in their daily lives.",
    "The program continued with a Help-Seeking and Mental Health Referral Orientation led by DepEd Siquijor, with Ma'am Ciarra Gwynn Jimenez serving as resource person. The discussion highlighted the importance of reaching out to trusted individuals, understanding available referral pathways, and seeking professional assistance when needed.",
    "These activities reinforced the importance of connection, encouragement, and collective responsibility in fostering a supportive school environment. Emer Anthony V. Docejo, Senior High School Teacher-in-Charge, delivered the closing remarks.",
    "Project Resilient is spearheaded by the Office of Board Member Brylle Deeiah T. Quio in collaboration with DepEd Siquijor, Subang Philippines, and Subang - Province of Siquijor. The initiative brings together local leadership, education partners, and youth volunteers to promote mental health awareness and suicide prevention among young people in the province.",
    "The EVNHS activity emphasized that mental health deserves understanding, emotional struggles call for compassion, and seeking help is an important step toward well-being. Through continued awareness and supportive connections, Project Resilient advances its message that every young person matters and no one should have to face life's challenges alone."
  ],
  image: "/assets/stories/project-resilient-evnhs-mental-health-awareness-2026.jpg",
  category: "Education & Capacity Building",
  partner: "Office of Board Member Brylle Deeiah T. Quio; DepEd Schools Division of Siquijor; Subang - Province of Siquijor"
},
  {
  slug: "subang-youth-mental-wellness-session-tara-kape-3-larena-2026",
  type: "Project Story",
  title: "Subang Philippines President Serves as Resource Speaker on Youth Mental Wellness at Tara Kape 3.0",
  date: "October 24, 2026",
  dateValue: "2026-10-24",
  excerpt: "Subang Philippines National Executive President Peter John C. Enorio served as a resource speaker on mental wellness during Tara Kape 3.0 at El Paraiso Campsite in Bintangan, Larena, Siquijor.",
  body: [
    "Young people gathered for an afternoon of reflection, meaningful conversations, and shared learning during Tara Kape 3.0: Paminaw, Pakig-istorya, Pahuway, held on October 24, 2026, at El Paraiso Campsite in Bintangan, Larena, Siquijor. Peter John C. Enorio, National Executive President of Subang Philippines, served as the resource speaker for a mental wellness-aligned session. The activity was led by the Larena Youth Care Organization (LYCO) and the Sangguniang Kabataan Municipal Federation of Larena.",
    "Designed as an activity-based, two-hour engagement, the session encouraged participants to reflect on their emotional well-being, practice compassionate listening, strengthen supportive relationships, and recognize the importance of rest and seeking help when needed.",
    "Anchored on the themes Paminaw (listen), Pakig-istorya (talk with one another), and Pahuway (rest), the session emphasized that mental well-being is not solely an individual responsibility. It is also shaped by the relationships and communities that allow young people to feel heard, supported, and understood.",
    "Rather than relying on a lecture-based format, the session incorporated interactive activities, individual reflection, paired conversations, and small-group discussions. These exercises gave participants opportunities to explore emotional awareness, respond more compassionately to others, and identify practical ways to care for themselves and support their peers.",
    "The discussions also highlighted the importance of listening without judgment, respecting personal boundaries, and recognizing when a friend may need assistance beyond what peer support can provide. Participants were encouraged to identify trusted people and appropriate support systems they could approach during difficult moments.",
    "Through this engagement, the session underscored the value of youth-centered conversations that approach mental wellness with empathy, care, and responsibility. It also demonstrated how participatory learning can give young people opportunities to reflect, learn from one another, and explore practical ways to foster more supportive communities.",
    "Subang - Province of Siquijor volunteer Jellian Macadildig assisted during the engagement, supporting Subang Philippines' participation in the activity. The engagement aligns with the organization's broader commitment to youth development, community well-being, and the creation of safer, more equitable, sustainable, and resilient communities.",
    "As young people continue to navigate personal, academic, social, and community responsibilities, conversations such as those fostered by Tara Kape 3.0 serve as reminders that listening, reaching out, and taking time to rest are meaningful steps toward building a culture of care.",
    "Paminaw. Pakig-istorya. Pahuway. Wala ka nag-inusara."
  ],
  image: "/assets/stories/subang-tara-kape-3-youth-mental-wellness-larena-2026.jpg",
  category: "Youth Leadership & Participation",
  partner: "Larena Youth Care Organization (LYCO); Sangguniang Kabataan Municipal Federation of Larena"
},
{
  slug: "peter-enorio-selected-top-30-ilace-regional-fellows-2026",
  type: "Volunteer Story",
  title: "Subang Philippines President Selected as Top 30 iLACE 2026 Regional Fellow",
  date: "September 12, 2026",
  dateValue: "2026-09-12",
  excerpt: "Subang Philippines National Executive President Peter John C. Enorio has been selected as one of the Top 30 Fellows for the face-to-face regional fellowship of the +iMPACT Leadership Academy for Civic Empowerment (iLACE) 2026.",
  body: [
    "Peter John C. Enorio, National Executive President of Subang Philippines, has been selected as one of the Top 30 Fellows who will advance to the face-to-face regional fellowship of the +iMPACT Leadership Academy for Civic Empowerment (iLACE) 2026. The selection follows the program's online learning phase and recognizes his participation and commitment to civic engagement, leadership, and meaningful community action.",
    "A youth leader from the Province of Siquijor, Enorio has dedicated years to volunteerism and community development, with initiatives spanning youth empowerment, environmental sustainability, and disaster resilience. Through Subang Philippines, he works with volunteers and community partners to promote civic participation and help build safer, more equitable, sustainable, and resilient communities.",
    "The regional fellowship will provide selected fellows with opportunities to deepen their learning, strengthen their leadership, and build connections with fellow youth leaders. For Enorio, the next phase offers another opportunity to broaden his understanding of civic leadership and bring relevant insights back to his work with communities and young volunteers.",
    "His selection reflects the continuing importance of investing in young people who are willing to take part in community problem-solving and public service. As he continues the iLACE journey, Enorio carries forward Subang Philippines' commitment to developing young people as active contributors to inclusive and meaningful community action."
  ],
  image: "/assets/stories/peter-enorio-top-30-ilace-regional-fellow-2026.jpg",
  category: "Youth Leadership & Participation",
  partner: "+iMPACT Leadership Academy for Civic Empowerment (iLACE)"
},
{
  slug: "subang-coastal-cleanup-poblacion-enrique-villanueva-2026",
  type: "Project Story",
  title: "Subang Volunteers and Local Partners Join Coastal Cleanup in Enrique Villanueva",
  date: "October 17, 2026",
  dateValue: "2026-10-17",
  excerpt: "Subang volunteers from across Siquijor joined local authorities and barangay officials in a coastal cleanup in Poblacion, Enrique Villanueva, reinforcing shared responsibility for environmental protection.",
  body: [
    "Subang volunteers and local partners gathered in Poblacion, Enrique Villanueva, Siquijor, on October 17, 2026, for a coastal cleanup initiative that began at approximately 7:30 AM. The activity brought together volunteers from different Subang municipal chapters and local authorities to help maintain the cleanliness of the coastal area and promote environmental responsibility.",
    "The initiative was led by Juliene Fe D. Abordo of Subang - Municipality of Enrique Villanueva, with support from fellow volunteers Roel L. Dagohoy, Jellian Macadildig, and Stella Elaine C. Maglinte of Subang - Municipality of Siquijor, as well as Ian Bahian and Martin Jacob P. Miñao of Subang - Municipality of Maria. Their participation demonstrated how volunteers from different communities can work together toward a shared environmental goal.",
    "The activity was supported by the Bureau of Fire Protection (BFP), Philippine Coast Guard (PCG), Philippine National Police (PNP), and Poblacion barangay officials. Their participation underscored the value of cooperation among youth volunteers, public safety agencies, and local community leaders in advancing environmental initiatives.",
    "Subang - Municipality of Enrique Villanueva also recognized the support and cooperation of the Poblacion Barangay Council, the Barangay Captain, the Local Government Unit of Enrique Villanueva, and the Local Youth Development Office. The team likewise expressed appreciation for the assistance and participation of Subang - Municipality of Maria and Subang - Municipality of Siquijor.",
    "The coastal cleanup reflects Subang Philippines' commitment to environmental sustainability and volunteerism. By bringing together volunteers and community partners, the initiative reinforces the principle that protecting Siquijor's coastal resources requires shared responsibility and continued community participation."
  ],
  image: "/assets/stories/subang-coastal-cleanup-poblacion-enrique-villanueva-2026.jpg",
  category: "Coastal & Marine Action"
},
  {
  slug: "subang-siquijor-international-coastal-cleanup-day-simacolong-2026",
  type: "Project Story",
  title: "Subang - Province of Siquijor Joins International Coastal Cleanup Day in Simacolong",
  date: "September 19, 2026",
  dateValue: "2026-09-19",
  excerpt: "Subang - Province of Siquijor volunteers joined an environmental cleanup in Simacolong, Lazi, collecting plastic waste and other litter in observance of International Coastal Cleanup Day.",
  body: [
    "Volunteers from Subang - Province of Siquijor gathered in Simacolong, Lazi, Siquijor, on September 19, 2026, to take part in a cleanup activity marking International Coastal Cleanup Day. The initiative brought volunteers together to support a cleaner environment through collective action.",
    "The activity began at approximately 6:30 AM and was led by Jaynard Cruz, Director of Environmental Affairs. Equipped with gloves, sacks, and cleaning materials, volunteers worked together to collect plastic waste, wrappers, and other litter found around the area.",
    "Beyond removing waste, the cleanup highlighted the importance of proper waste disposal and shared responsibility for environmental protection. It also provided an opportunity for volunteers to demonstrate how community participation can contribute to cleaner public spaces.",
    "Through activities like this, Subang - Province of Siquijor continues to promote environmental responsibility and volunteerism. Collective efforts, sustained by responsible waste practices and community participation, can help build cleaner and more resilient communities."
  ],
  image: "/assets/stories/subang-siquijor-international-coastal-cleanup-day-simacolong-2026.jpg",
  category: "Coastal & Marine Action"
},
  {
  slug: "subang-siquijor-childrens-creativity-science-kimba-2025",
  type: "Project Story",
  title: "Subang - Siquijor Brings Creative Learning and Science Activities to Children in Kimba",
  date: "June 14, 2025",
  dateValue: "2025-06-14",
  excerpt:
    "Subang - Siquijor organized a children's learning activity in Barangay Kimba, Lazi, featuring basic drawing, hands-on science experiments, and group games designed to encourage creativity, curiosity, and teamwork.",
  body: [
    "On June 14, 2025, Subang - Siquijor conducted “Inspiring Young Hearts and Minds: A Comprehensive Program for Children's Creativity and Hands-on Experiments” in Barangay Kimba, Lazi, Siquijor. The activity brought children together for interactive learning experiences combining creativity, science, and play.",
    "The program featured basic drawing workshops, hands-on science experiments, and children's games that encouraged participants to explore, express themselves, and work together. Through these activities, children had opportunities to engage with creative exercises and observe scientific concepts in an accessible, participatory setting.",
    "The initiative was spearheaded by Niño Sierras, Director of Community Affairs, together with Deputy Director Jannah Omandam. Their team facilitated the activities and helped deliver the program for children in the community.",
    "Subang - Siquijor extended its appreciation to Hon. Danilo C. Yano and SK Chairperson Vladimir Josh B. Jumantoc for welcoming and supporting the activity. The organization also recognized Hon. Phil Moore Largo and Local Youth Development Officer Jhaye Largo for granting the necessary permission and supporting youth-focused initiatives.",
    "Ms. Fritzie Omandam was recognized as the activity's major sponsor, whose contribution helped make the program possible.",
    "Through initiatives such as this, Subang - Siquijor creates opportunities for children to explore their interests, participate in educational activities, and learn alongside their peers. The program reflects the value of collaboration among volunteers, community leaders, and local supporters in making learning activities accessible at the barangay level."
  ],
  image: "/assets/stories/subang-siquijor-childrens-creativity-science-kimba-2025.jpg",
  category: "Education & Capacity Building",
  partner: "Subang - Siquijor"
},
  {
  slug: "kauban-mo-project-outreach-lico-an-maria-siquijor-2026",
  type: "Project Story",
  title: "Kauban Mo Project Brings Learning and Volunteerism to Barangay Lico-an",
  date: "October 11, 2026",
  dateValue: "2026-10-11",
  excerpt:
    "Through the Kauban Mo Project, Subang - Province of Siquijor brought children together for reading and mathematics workshops, interactive games, and a community outreach activity in Barangay Lico-an, Maria.",
  body: [
    "Subang - Province of Siquijor conducted a community outreach activity in Barangay Lico-an, Maria, Siquijor, on October 11, 2026, through the Kauban Mo Project. Initiated by Subang - Maria, the activity brought volunteers, children, and families together for a day of learning, play, and community engagement.",
    "The Kauban Mo Project is spearheaded by Subang Philippines Executive Vice President Dyn Michael M. Lozana, with the October 11 implementation led by Subang - Province of Siquijor Director Rachel Gulahab. The initiative aims to reach communities across the province, encourage volunteerism among young people, and promote active participation in building stronger communities.",
    "The outreach featured reading and mathematics workshops, interactive games, and the provision of food for participating children. Through these activities, volunteers created opportunities for children to learn, interact, and participate in a welcoming community setting.",
    "Subang - Province of Siquijor expressed its gratitude to the Barangay Council of Lico-an, Maria, for supporting the initiative and welcoming the volunteers. The organization also recognized the parents and children who participated and contributed to the activity.",
    "Through the Kauban Mo Project, Subang Philippines seeks to bring volunteerism closer to local communities, demonstrating how time, skills, and shared resources can support children's learning and community participation. By bringing outreach activities to individual barangays, the initiative aims to encourage more young people to take part in meaningful community service."
  ],
  image: "/assets/stories/kauban-mo-project-outreach-lico-an-maria-siquijor-2026.jpg",
  category: "Education & Capacity Building",
  partner: "Barangay Council of Lico-an, Maria"
},
  {
  slug: "subang-siquijor-organizational-strengthening-activity-2026",
  type: "Project Story",
  title: "Subang - Province of Siquijor Conducts Organizational Strengthening Activity",
  date: "October 10, 2026",
  dateValue: "2026-10-10",
  excerpt:
    "Subang - Province of Siquijor gathered its volunteers and officers for an organizational strengthening activity focused on onboarding, leadership, volunteerism, community development practice, and team building.",
  body: [
    "Subang - Province of Siquijor gathered its volunteers and officers on October 10, 2026, for an Organizational Strengthening Activity in Poblacion Sur, Maria, Siquijor. The activity focused on developing organizational knowledge, strengthening leadership, and fostering collaboration among volunteers.",
    "The program opened with an onboarding session led by Subang Philippines Executive Vice President Dyn Michael M. Lozana. In the afternoon, he facilitated sessions on leadership and the realities of volunteerism in the Province of Siquijor, encouraging participants to reflect on the challenges and responsibilities involved in community service.",
    "Subang Philippines Executive President Peter John C. Enorio then facilitated an interactive session on the Fundamentals of Community Development Practice. The session introduced participants to key concepts and approaches to community development, emphasizing the importance of understanding community needs and engaging people meaningfully in the development process.",
    "The activity also featured a series of team-building exercises facilitated by Subang Philippines officers, providing opportunities for volunteers to strengthen their teamwork and build camaraderie.",
    "Through this organizational strengthening activity, Subang - Province of Siquijor continues to invest in its volunteers by creating opportunities for learning, leadership development, and collaboration in support of its community development work."
  ],
  image: "/assets/stories/subang-siquijor-organizational-strengthening-activity-2026.jpg",
  category: "Youth Leadership & Participation",
  partner: "Subang - Province of Siquijor"
},
  {
  slug: "subang-gender-responsive-water-security-discussion-2026",
  type: "Project Story",
  title: "Subang Philippines Participates in Discussion on Gender-Responsive Approaches to Water Security",
  date: "July 27, 2026",
  dateValue: "2026-07-27",
  excerpt:
    "Subang Philippines joined a regional discussion on gender-responsive approaches to water security, exploring the connections between water access, gender equality, human rights, and sustainable development.",
  body: [
    "Subang Philippines, represented by National Executive President Peter John C. Enorio, participated in a discussion on gender-responsive approaches to water security on July 27, 2026. The session examined the connections between water access, gender equality, human rights, and sustainable development.",
    "Moderated by Christine Hayo of the Asian Development Bank, the discussion highlighted Sustainable Development Goal 5 (Gender Equality), SDG 6 (Clean Water and Sanitation), and SDG 17 (Partnerships for the Goals) as interconnected areas in addressing water security.",
    "Dr. Ebru Jagansukumu highlighted the scale of gender disparities in access to water, noting that approximately 1.1 billion women lack access to safely managed drinking water, while around 1.8 billion women do not have water available on their premises.",
    "Attorney Chrissy Shafina Twyla Rubin discussed the gender dimensions of the human right to water, noting that approximately 380 million women and girls experience high or critical water stress.",
    "The discussion emphasized the importance of incorporating gender considerations into water policies and investments, particularly in ensuring that responses account for the different circumstances and needs of communities affected by water insecurity.",
    "For Subang Philippines, the session provided a learning opportunity to deepen its understanding of gender-responsive approaches to water security and their relevance to community development. The insights from the discussion can inform the organization's continuing efforts to consider inclusive and equitable approaches in its programs, partnerships, and community-based initiatives.",
    "Through participation in regional learning spaces, Subang Philippines continues to build organizational knowledge and connect relevant insights with its work in environmental sustainability, community development, youth participation, and resilience."
  ],
  image: "/assets/stories/subang-gender-responsive-water-security-discussion-2026.jpg",
  category: "Environmental Sustainability"
},
  {
  slug: "subang-aun-generative-ai-higher-education-webinar-2026",
  type: "Project Story",
  title: "Subang Philippines Engages in AUN Discussion on Generative AI in Higher Education",
  date: "September 28, 2026",
  dateValue: "2026-09-28",
  excerpt:
    "Subang Philippines joined an ASEAN University Network discussion on generative artificial intelligence in higher education, examining AI governance, faculty competencies, academic integrity, and the gap between institutional policy and classroom practice.",
  body: [
    "Subang Philippines participated in a regional discussion on the responsible use of generative artificial intelligence (GenAI) in higher education, bringing together perspectives on institutional governance, faculty capacity-building, and classroom practice across ASEAN.",
    "Representing Subang Philippines, Peter John C. Enorio joined the webinar organized within the ASEAN University Network (AUN) ecosystem. The discussion examined how higher education institutions can respond to the growing use of GenAI while addressing academic integrity, data privacy, educational quality, and meaningful human participation.",
    "The discussion highlighted the growing use of GenAI among students and faculty across the region. A presentation on the AUN Digital Transformation (AUN DX) AI governance and ethics framework, led by Chidchanok, cited survey findings from 906 respondents across six ASEAN countries and 10 universities. The findings indicated substantial daily use of GenAI among both students and faculty, while also pointing to gaps in awareness of institutional policies governing its use.",
    "The AUN DX framework presented a structured approach to AI governance based on principles including security, safety, robustness, transparency, explainability, privacy, data protection, and accountability. It also outlined four levels of AI risk, recognizing that different applications require different forms of institutional oversight.",
    "Under the framework, critical or life-altering systems would require university leadership oversight and external auditing, while high-risk applications such as admissions and grading would require committee review and data protection impact assessments. Medium-risk learning applications would be supervised by a designated dean or system owner, while lower-risk applications such as information bots and sandboxes could operate with greater autonomy.",
    "The discussion also featured PSU Paiun, a platform of Prince of Songkla University (PSU) that demonstrated an institutional approach to deploying an on-premises AI model while maintaining control over university data. The example illustrated one possible approach for institutions seeking to develop AI capabilities while managing sensitive campus information.",
    "The webinar also examined the competencies educators may need in an AI-enabled learning environment. Lim introduced a GenAI Responsive Competency Framework that shifts attention from teacher-centered technology use toward approaches that allow students to take greater ownership of learning and engage in creative co-construction with AI tools.",
    "The framework covers four competency dimensions from educator and student perspectives: curriculum design and development, teaching and learning processes, assessment strategies, and AI literacy. Lim also presented a 96-item self-assessment tool designed to help lecturers assess their competencies across basic, intermediate, and advanced levels. The approach emphasized professional learning within academic disciplines and teacher-driven development alongside institutional support.",
    "Miguel discussed the role of AUN AIE in helping institutions translate these frameworks into practice through regional collaboration and faculty development initiatives. The discussion considered the potential of technologies such as natural language processing to support more personalized learning pathways, while emphasizing the continued importance of human oversight in maintaining educational quality and addressing potential bias, particularly in assessment.",
    "Participants also examined the gap that can emerge between institutional AI policies and classroom practice. One challenge discussed was the implementation gap that occurs when AI policies are communicated informally but are not clearly incorporated into course syllabi and other academic guidelines.",
    "Another concern was the trust gap between institutions and students. While disclosure of AI use is increasingly recognized as an important practice, students may hesitate to disclose their use of AI tools because of concerns about potential consequences.",
    "These discussions pointed to a broader challenge for higher education institutions: translating high-level principles for ethical AI into clear, practical guidance that reflects the realities of teaching and learning.",
    "For Subang Philippines, the discussion provided an opportunity to examine emerging questions surrounding GenAI through the lenses of governance, education, accountability, and human development. As AI continues to influence how young people learn, create, communicate, and participate in society, understanding both its opportunities and the safeguards surrounding its use becomes increasingly relevant to youth and education work.",
    "Through continued participation in learning opportunities and regional discussions, Subang Philippines engages with emerging developments in education, science and technology, and youth participation while connecting these conversations with broader questions of responsible community development."
  ],
  image: "/assets/stories/subang-aun-generative-ai-higher-education-webinar-2026.jpeg",
  category: "Education & Capacity Building",
  partner: "ASEAN University Network"
},
  {
  slug: "subang-youth-discussion-linggo-ng-kabataan-pangi-2026",
  type: "Project Story",
  title: "Subang Philippines Brings Youth of Barangay Pangi Together for Linggo ng Kabataan 2026",
  date: "September 13, 2026",
  dateValue: "2026-09-13",
  excerpt:
    "Subang Philippines partnered with the Sangguniang Kabataan Council of Barangay Pangi for a youth discussion on sustainable development, shared aspirations, and meaningful youth participation during Linggo ng Kabataan 2026.",
  body: [
    "Subang Philippines, in partnership with the Sangguniang Kabataan (SK) Council of Barangay Pangi, brought young people together for a youth discussion on September 13, 2026, as part of the community's Linggo ng Kabataan 2026 activities.",
    "Led by SK Chairperson Christian Ian B. Cariño and the SK Council of Barangay Pangi, the activity provided a space for young people to discuss sustainable development, shared aspirations, and meaningful youth participation.",
    "Guided by the official Linggo ng Kabataan 2026 theme, “Different Contexts, Common Aspirations,” the session encouraged participants to reflect on their different circumstances, exchange perspectives, and explore how young people can contribute to their communities despite differences in context.",
    "The discussion centered on three areas: the United Nations Sustainable Development Goals (UN SDGs), AmBisyon Natin 2040, and the Ten Centers of Youth Participation. Through interactive activities and open discussions, participants connected these broader development and youth participation frameworks with their own experiences and community realities.",
    "Subang - Province of Siquijor (SPS) Volunteer Jellian Macadildig facilitated the discussion on the United Nations Sustainable Development Goals, introducing the 17 goals and their relevance to everyday community concerns. Participants were given different scenarios and asked to identify which SDGs were reflected in each situation, helping them connect the global goals with real-life experiences.",
    "SPS Volunteer Venice Dawn D. Girasol led the discussion on AmBisyon Natin 2040, introducing the country's long-term vision of a matatag, maginhawa, at panatag na buhay. Participants were assigned different personas and asked to consider a proposed barangay policy based on their characters' circumstances before discussing whether they agreed or disagreed with it. The activity encouraged participants to recognize how different circumstances can shape perspectives while still allowing communities to work toward common aspirations.",
    "Subang Philippines National Executive President Peter John C. Enorio facilitated the discussion on the Ten Centers of Youth Participation, highlighting different ways young people can participate in their communities and contribute to decision-making and development. The discussion emphasized that youth participation goes beyond being present in activities and includes taking meaningful roles in addressing community concerns and shaping local development.",
    "Subang - CTU Volunteer Ruth C. Enorio facilitated the synopsis, helping participants draw together the key ideas and reflections from the three sessions. SPS Volunteer Angel Dela Peña also served as one of the facilitators during the activity, supporting the discussions and activities throughout the session.",
    "Across the discussions, participants returned to a common idea: young people may come from different circumstances, but they can still share aspirations for safer, more inclusive, sustainable, and resilient communities.",
    "Through activities such as this, Subang Philippines continues to create spaces where young people can gain practical knowledge, exchange perspectives, and connect broader development goals with the realities and aspirations of their communities. In partnership with local youth leaders and community institutions, these spaces provide opportunities for young people to participate meaningfully in community development."
  ],
  image: "/assets/stories/subang-youth-discussion-linggo-ng-kabataan-pangi-2026.jpg",
  category: "Youth Leadership & Participation",
  partner: "Sangguniang Kabataan Council of Barangay Pangi"
},
  {
  slug: "subang-president-notre-dame-university-leadership-seminar-2026",
  type: "Project Story",
  title: "Subang President Serves as Resource Speaker at Notre Dame University Leadership Seminar",
  date: "August 23, 2026",
  dateValue: "2026-08-23",
  excerpt:
    "Subang Philippines National Executive President Peter John C. Enorio served as a resource speaker at a three-hour leadership training seminar for student leaders at Notre Dame University in Cotabato City.",
  body: [
    "On August 23, 2026, Subang Philippines National Executive President Peter John C. Enorio served as a resource speaker during the Leadership Training Seminar for Student Leaders at Notre Dame University in Cotabato City.",
    "The three-hour, activity-based session brought together student leaders from the Supreme Secondary Learner Government (SSLG), Barkada Kontra Droga (BKD), and Youth for Environment in Schools Organization (YES-O) for an interactive discussion on leadership, meaningful youth participation, and nation-building.",
    "Anchored on AmBisyon Natin 2040, the United Nations Sustainable Development Goals (SDGs), and the Ten Centers of Youth Participation, the session encouraged participants to look beyond organizational positions and activities toward purposeful action, measurable impact, meaningful partnerships, and sustainable leadership.",
    "The engagement also introduced participants to the United Nations system and opportunities for youth organizations to engage in international development initiatives, connecting local youth leadership with broader national and global development agendas.",
    "The session reflected Subang Philippines' continuing work in youth leadership and capacity building, creating spaces where young people can connect leadership practice with community development and wider development priorities."
  ],
  image: "/assets/stories/subang-president-notre-dame-university-leadership-seminar-2026.jpg",
  category: "Youth Leadership & Participation",
  partner: "Notre Dame University"
},
  {
  slug: "subang-himamat-peace-camp-5-0-2026",
  type: "Project Story",
  title: "Subang Philippines Participates in HIMAMAT Peace Camp 5.0",
  date: "July 24–26, 2026",
  dateValue: "2026-07-24",
  excerpt:
    "Subang Philippines joined HIMAMAT Peace Camp 5.0 in Siquijor, contributing facilitators, participants, and a panelist to discussions on youth leadership, volunteerism, peacebuilding, and nation-building.",
  body: [
    "Subang Philippines took part in HIMAMAT Peace Camp 5.0, held from July 24 to 26, 2026 at the Siquijor Police Provincial Office in Siquijor and Capilay Spring Park in San Juan. The engagement brought Subang volunteers and leaders into a youth-centered space focused on leadership, peacebuilding, and service.",
    "Serving as camp facilitators were Subang Philippines Vice President for Community Affairs Jan Blair More J. Omandam, Subang - Province of Siquijor Chapter Environmental Affairs Deputy Director Jarrale Jaralve, and Subang - Lazi Chapter volunteer AJ Garsula. Xeian Daug Austerio and Roxiel Jean Domat-ol represented the Subang - Province of Siquijor Chapter as participants.",
    "Subang Philippines National Executive President Peter John C. Enorio also served as a panelist during the Young Leaders Forum, where he shared perspectives on leadership, volunteerism, peacebuilding, and nation-building.",
    "HIMAMAT Peace Camp 5.0 was spearheaded by the Provincial Government of Siquijor through the Office of Board Member Brylle Deeiah T. Quio and the Provincial Disaster Risk Reduction and Management Office of Siquijor, in partnership with the Siquijor Police Provincial Office, KKDAT Siquijor, and other government, youth, and education stakeholders.",
    "Through its participation in the camp, Subang Philippines contributed to a broader conversation on developing young people as active participants in community service, peacebuilding, and nation-building."
  ],
  image: "/assets/stories/subang-himamat-peace-camp-5-0-2026.jpg",
  category: "Youth Leadership & Participation",
  partner: "Provincial Government of Siquijor"
},
  {
  slug: "subang-siquijor-zero-waste-coastal-cleanup-waste-assessment-2024",
  type: "Project Story",
  title: "Subang Supports Coastal Cleanup and Waste Assessment in Siquijor",
  date: "December 27, 2024",
  dateValue: "2024-12-27",
  excerpt: "Subang leaders and volunteers joined Zero Waste Youth Siquijor and Mother Earth Foundation Philippines for a coastal cleanup, waste assessment, and brand audit in Caticugan, Siquijor.",
  body: [
    "Subang leaders and volunteers joined Zero Waste Youth Siquijor and Mother Earth Foundation Philippines for a coastal cleanup, waste assessment, and brand audit at La Isla Bonita in Caticugan, Siquijor, on December 27, 2024.",
    "The activity was led by Zero Waste Youth Siquijor President Justin Anton Aguisanda, together with Mother Earth Foundation Siquijor Assistant Project Officer Beleeth L. Bernardo and Community Organizer Sylma Fern T. Guibone.",
    "The waste assessment and brand audit were designed to generate information that could help communities and decision-makers better understand waste management challenges and inform local policy discussions related to Republic Act No. 9003, the Ecological Solid Waste Management Act of 2000.",
    "Subang National Executive President Peter John C. Enorio delivered a message during the activity emphasizing the value of relevant community data in supporting local policy development. Subang representatives included Raf B. Jimenez of Subang - University of San Carlos, Jerecho Jose P. Sumalpong of Subang - Visayas State University, and former Subang - Siquijor Human Resource Director Jehan Joane M. Jumalon.",
    "The activity also involved the Sangguniang Kabataan Barangay Council of Taloot in Argao, Cebu, Leaders and Advocates for Greater Siquijor, Siquijor Advocates for Adolescent Health and Development, the Office of Board Member Brylle Deeiah D. Tumarong, and the Provincial Youth Development Council.",
    "Subang's participation connected its youth and volunteer network with a broader community effort to address waste management through environmental action, data gathering, and local collaboration."
  ],
  image: "/assets/stories/subang-siquijor-zero-waste-coastal-cleanup-waste-assessment-2024.jpg",
  category: "Waste Management & Circularity",
  partner: "Zero Waste Youth Siquijor and Mother Earth Foundation Philippines"
},
  {
  slug: "subang-alegria-mangrove-growing-coastal-cleanup-2024",
  type: "Project Story",
  title: "Subang Leads Mangrove Growing and Coastal Cleanup in Alegria",
  date: "December 21, 2024",
  dateValue: "2024-12-21",
  excerpt: "Subang volunteers conducted mangrove growing and coastal cleanup activities in Santa Filomena, Alegria, combining coastal restoration with shoreline waste removal.",
  body: [
    "Subang volunteers conducted a mangrove growing and coastal cleanup activity in Barangay Santa Filomena, Alegria, Cebu, on December 21, 2024, continuing the organization's work in coastal restoration and environmental stewardship.",
    "The activity was led by National Executive President Peter John C. Enorio, together with CTU chapter leaders and volunteers including Krista Marie Frances C. Bicada, Dennis B. Bendulo, Cedrick B. Parojinog, Rodney Joseph B. Sundo, Laurence Glenn B. Parojinog, and volunteer interns Shaina Faith D. Visorro and Queenelene Faith N. Perpetua.",
    "The mangrove growing component involved Rhizophora species and followed natural zonation and tidal elevation considerations in determining planting locations.",
    "Volunteers also conducted a coastal cleanup to remove trash and debris from the shoreline, addressing waste that could contribute to coastal and marine pollution.",
    "By combining mangrove restoration with coastal cleanup, the activity brought together two complementary forms of environmental action: restoring coastal vegetation and reducing waste along the shoreline."
  ],
  image: "/assets/stories/subang-alegria-mangrove-growing-coastal-cleanup-2024.jpg",
  category: "Coastal & Marine Action",
  partner: "Subang - CTU-Barili"
},
  {
  slug: "subang-siquijor-environmental-awareness-month-2024",
  type: "Project Story",
  title: "Subang - Siquijor Deepens Environmental Learning Through Expert Sessions",
  date: "November 30, 2024",
  dateValue: "2024-11-30",
  excerpt: "Subang - Siquijor marked Environmental Awareness Month with sessions on environmental leadership and marine conservation at Lazi National Agricultural School.",
  body: [
    "Subang - Siquijor marked Environmental Awareness Month on November 30, 2024, by bringing environmental practitioners into a learning session for its members at Lazi National Agricultural School.",
    "The program opened with a session by Nancy Mae B. Omandam on environmental leadership. Participants worked through a SWOT analysis to examine organizational strengths, weaknesses, opportunities, and threats in relation to environmental initiatives.",
    "Sue Ong, Shark Coordinator of the Wildlife Conservation Society Philippines, followed with a discussion on marine conservation. The session covered the ecological role of sharks, marine species life cycles, and threats including overfishing, habitat destruction, and climate change.",
    "The discussions provided Subang - Siquijor members with additional perspectives that could inform the chapter's environmental planning and future conservation activities.",
    "The activity was supported by Lazi National Agricultural School, led by Principal I Ana Rose M. Cabasag, reinforcing the role of partnerships and knowledge-sharing in environmental education."
  ],
  image: "/assets/stories/subang-siquijor-environmental-awareness-month-2024.jpg",
  category: "Environmental Sustainability",
  partner: "Lazi National Agricultural School"
},
  {
  slug: "subang-siquijor-batang-malaya-campaign-2024",
  type: "Project Story",
  title: "Subang - Siquijor Supports Batang Malaya Campaign in Maria",
  date: "November 26, 2024",
  dateValue: "2024-11-26",
  excerpt: "Subang - Siquijor supported the Batang Malaya campaign in Maria, Siquijor through children's activities and volunteer engagement during an inter-agency effort to address child labor.",
  body: [
    "Subang - Siquijor joined government agencies, local offices, and community partners in supporting the Batang Malaya campaign in Maria, Siquijor, on November 26, 2024.",
    "The activity was led by the Department of Labor and Employment - Siquijor and brought together partners including the National Council Against Child Labor Philippines, Department of Social Welfare and Development, Provincial Government of Siquijor, and Technical Education and Skills Development Authority - Lazi Technical Institute.",
    "Local partners included the Provincial Social Welfare and Development Office, Local Government Unit of Maria, Public Employment Service Office, Sangguniang Kabataan of Maria, and the Office of Board Member Brylle Deeiah Tumarong-Quio.",
    "Subang - Siquijor contributed through children's games and volunteer engagement, supporting the campaign's broader effort to promote children's rights and address child labor.",
    "TESDA also provided parents with technical skills training, including cooking, as part of efforts to strengthen livelihood opportunities.",
    "Subang's participation reflected its continuing involvement in youth and community initiatives that connect volunteerism with social responsibility and community support."
  ],
  image: "/assets/stories/subang-siquijor-batang-malaya-campaign-2024.jpg",
  category: "Community Development",
  partner: "Department of Labor and Employment - Siquijor"
},
  {
  slug: "subang-siquijor-diploma-at-diskarte-project-2024",
  type: "Project Story",
  title: "Subang - Siquijor Equips More Than 200 Students with Career Skills",
  date: "October 30, 2024",
  dateValue: "2024-10-30",
  excerpt: "The Diploma at Diskarte Project provided more than 200 fourth-year students in Siquijor with practical training in CV writing and interview skills.",
  body: [
    "Subang - Siquijor launched the Diploma at Diskarte Project in October 2024, providing career preparation training to more than 200 fourth-year students at Siquijor State College.",
    "The two-day program focused on CV writing and interview skills, addressing practical competencies students can use as they prepare to enter professional opportunities after graduation.",
    "The workshop was conducted in partnership with Hon. Brylle Deeiah Tumarong-Quio, the Provincial Government of Siquijor under Governor Jake Vincent S. Villa, and Siquijor State College under SUC President II Dr. Steven J. Sumaylo.",
    "HR professional Maika Marcene C. Solomon led the training, providing guidance on resume development and interview techniques.",
    "Through the Diploma at Diskarte Project, Subang - Siquijor combined youth development and education with practical career preparation, giving students tools they can carry into their transition from university to employment and professional life."
  ],
  image: "/assets/stories/subang-siquijor-diploma-at-diskarte-project-2024.jpg",
  category: "Education & Capacity Building",
  partner: "Siquijor State College"
},
  {
  slug: "subang-siquijor-alagad-volunteer-summit-2024",
  type: "Project Story",
  title: "Subang Leaders Share Volunteerism and Leadership Lessons at Alagad Siquijor Summit",
  date: "August 26, 2024",
  dateValue: "2024-08-26",
  excerpt: "The Alagad Siquijor Volunteer Summit 2024 brought youth leaders together in Lazi for discussions, leadership activities, and conversations on meaningful volunteerism.",
  body: [
    "Youth leaders from across Siquijor gathered in Lazi on August 26, 2024, for Alagad Siquijor: Volunteer Summit 2024, a day focused on volunteerism, leadership, communication, and community service.",
    "Subang leaders played several roles throughout the program. SPS Education Department Director Nikki Lois O. Villas opened the program with reflections on four values drawn from her volunteer experience: passion, dedication, teamwork, and purpose.",
    "Subang National Executive President Peter John C. Enorio delivered a plenary talk on volunteerism in the Philippines, encouraging participants to recognize the role of volunteer action in community development and to direct their efforts toward meaningful service.",
    "SPS Provincial Director Dyn Michael M. Lozana followed with a discussion on communication and leadership, while SPS Community Affairs Department Director Jan Blair More J. Omandam shared reflections from his own volunteer journey.",
    "The afternoon featured \"In the Heart of Volunteers,\" where youth leaders from Padayon Youth Empowered Leader, Zero Waste Youth Siquijor, and the Supreme Secondary Learner Government of Lazi National Agricultural School shared their organizations' experiences.",
    "Team-building activities, leadership challenges, and a Youth Jam completed the program, giving participants opportunities to strengthen relationships and reflect on leadership through service.",
    "The summit brought together different youth organizations and volunteers around a common conversation on how young people can contribute to their communities through sustained and purposeful volunteerism."
  ],
  image: "/assets/stories/subang-siquijor-alagad-volunteer-summit-2024.jpg",
  category: "Youth Leadership & Participation",
  partner: "Alagad Siquijor"
},
  {
  slug: "subang-siquijor-himamat-peace-camp-2024",
  type: "Project Story",
  title: "Subang - Province of Siquijor Supports Himamat Peace Camp 3.0",
  date: "July 29-31, 2024",
  dateValue: "2024-07-29",
  excerpt: "Subang - Province of Siquijor contributed to Himamat Peace Camp 3.0 through sessions on media literacy and project proposal development for young leaders.",
  body: [
    "Subang - Province of Siquijor supported Himamat Peace Camp 3.0, held from July 29 to 31, 2024, at the Siquijor Police Provincial Headquarters in Caipilan, Siquijor.",
    "The camp carried the theme \"Be Empowered to Lead and Protect the Siquijodnon Youth\" and brought together young leaders for sessions focused on leadership, communication, and youth development.",
    "Subang National Executive President Peter John C. Enorio facilitated a session on media literacy, discussing responsible social media use and the importance of truthfulness in communication.",
    "Subang - Province of Siquijor Provincial Director Dyn Michael M. Lozana also facilitated a session on project proposal drafting for Sangguniang Kabataan Chairpersons, focusing on developing proposals with clear direction and leadership objectives.",
    "The activity provided Subang with an opportunity to contribute its experience in communications and youth development to a broader leadership and peace-building initiative in Siquijor."
  ],
  image: "/assets/stories/subang-siquijor-himamat-peace-camp-2024.jpg",
  category: "Youth Leadership & Participation",
  partner: "Himamat Peace Camp 3.0"
},
  {
  slug: "subang-ctu-barili-arts-science-festival-2024",
  type: "Project Story",
  title: "Subang Joins CTU-Barili's 76th Anniversary Arts and Science Festival",
  date: "May 30-31, 2024",
  dateValue: "2024-05-30",
  excerpt: "Subang joined CTU-Barili's 76th anniversary celebration through an Arts and Science Festival showcasing student research, visual arts, and photography.",
  body: [
    "Cebu Technological University - Barili Campus marked its 76th founding anniversary on May 30 and 31, 2024, with an Arts and Science Festival that brought together scientific inquiry, creative expression, and student participation.",
    "The festival was organized through a collaboration among the Research and Development Office, Graduate School Office, Culture and the Arts Office, and Subang, represented by National Executive President Peter John C. Enorio.",
    "Three major components formed the festival: the Student Research Congress, Art Gallery and Competition, and Photo Contest. The Student Research Congress featured 13 student studies presented through oral presentations and research posters.",
    "The research presentations covered a range of topics, including technological and environmental concerns, while the art gallery and competition provided students from different colleges with a platform to showcase their creative work.",
    "The Photo Contest invited students to document the campus anniversary celebration through photography, creating a visual record of the event and its community atmosphere.",
    "The festival concluded with a ceremony recognizing the participants and winners. Beyond the anniversary celebration, the event provided students with opportunities to communicate research, express creativity, and engage with different areas of campus life."
  ],
  image: "/assets/stories/subang-ctu-barili-arts-science-festival-2024.jpg",
  category: "Education & Capacity Building",
  partner: "Cebu Technological University - Barili Campus"
},
  {
  slug: "subang-siquijor-nia-dam-world-environment-day-cleanup-2024",
  type: "Project Story",
  title: "Subang - Province of Siquijor Leads NIA Dam River Cleanup",
  date: "June 5, 2024",
  dateValue: "2024-06-05",
  excerpt: "Subang - Province of Siquijor conducted a river cleanup at the NIA Dam in Tagmanocan, Lazi, as part of its World Environment Day activities.",
  body: [
    "Subang - Province of Siquijor marked World Environment Day on June 5, 2024, through a river cleanup at the NIA Dam in Tagmanocan, Lazi, Siquijor.",
    "The activity was organized by the Subang - Province of Siquijor Environmental Affairs Department, bringing volunteers together to remove debris and address waste along the river area.",
    "The cleanup was led by Environmental Affairs Director Jaynard Cruz and Deputy Director Jarrale Jaralve and was aligned with the 2024 World Environment Day theme, \"Our Land. Our Future.\"",
    "The activity demonstrated the chapter's continuing focus on environmental stewardship through direct community-based action and care for local waterways."
  ],
  image: "/assets/stories/subang-siquijor-nia-dam-world-environment-day-cleanup-2024.jpg",
  category: "Environmental Sustainability",
  partner: "Subang - Province of Siquijor"
},
  {
  slug: "subang-ctu-barili-world-environment-day-river-cleanup-2024",
  type: "Project Story",
  title: "Subang Leads World Environment Day River Cleanup at CTU-Barili",
  date: "June 5, 2024",
  dateValue: "2024-06-05",
  excerpt: "Subang's Environmental Affairs Department led a river cleanup at CTU-Barili Campus for World Environment Day, bringing volunteers together to remove litter and debris from the campus river.",
  body: [
    "Subang's Environmental Affairs Department marked World Environment Day on June 5, 2024, with a river cleanup at Cebu Technological University - Barili Campus.",
    "Led by SEAD Vice-President Rodney Joseph B. Sundo and SEAD Deputy Director Augustin P. Tapinit, the activity brought volunteers together to remove litter and debris from the campus river.",
    "The cleanup was conducted under the 2024 World Environment Day theme, \"Our Land. Our Future,\" and focused on direct action to address pollution in the campus environment.",
    "The activity added another chapter to Subang's continuing environmental work at CTU-Barili, where river restoration, bamboo propagation, native tree conservation, and other environmental initiatives have formed part of the organization's campus-based efforts."
  ],
  image: "/assets/stories/subang-ctu-barili-world-environment-day-river-cleanup-2024.jpg",
  category: "Environmental Sustainability",
  partner: "Cebu Technological University - Barili Campus"
},
  {
  slug: "subang-siquijor-pydc-membership-2nd-quarter-meeting-2024",
  type: "Project Story",
  title: "Subang - Province of Siquijor Joins Provincial Youth Development Council",
  date: "June 27, 2024",
  dateValue: "2024-06-27",
  excerpt: "Subang - Province of Siquijor was formally inducted as a member of the Provincial Youth Development Council during its second-quarter meeting in Siquijor.",
  body: [
    "The Provincial Youth Development Council of Siquijor concluded its second-quarter meeting on June 27, 2024, at the New Capitol Building in Polangyuta, bringing together recognized youth organizations and provincial stakeholders to review accomplishments and plan activities for the succeeding quarter.",
    "The meeting was presided over by Wilkie T. Bragas, Vice-President of the Sangguniang Kabataan Provincial Federation of Siquijor and Sangguniang Kabataan Municipal Federated President of Maria. First District Board Member Dr. Brylle Deeiah Tumarong-Quio and Provincial Youth Development Officer Dex Magtahas were also present.",
    "The council reviewed its accomplishments, conducted the election and oath-taking of new PYDC officers, and discussed proposed activities for the next quarter.",
    "A key development during the meeting was the formal induction of Subang - Province of Siquijor as a member of the Provincial Youth Development Council. The membership established a formal avenue for Subang's provincial chapter to participate in discussions and coordination related to youth development in Siquijor.",
    "Atty. Dale Tudtud, Chief of Staff of the Governor's Office, also attended the meeting and provided support and insights from the provincial administration.",
    "Subang's inclusion in the PYDC marked another step in strengthening its participation in organized youth development efforts and creating opportunities for collaboration with other youth organizations and provincial stakeholders."
  ],
  image: "/assets/stories/subang-siquijor-pydc-membership-2nd-quarter-meeting-2024.jpg",
  category: "Youth Leadership & Participation",
  partner: "Provincial Youth Development Council of Siquijor"
},
  {
  slug: "subang-siquijor-coastal-cleanup-community-outreach-lazi-2024",
  type: "Project Story",
  title: "Subang - Province of Siquijor Conducts Coastal Cleanup and Community Outreach in Lazi",
  date: "June 23, 2024",
  dateValue: "2024-06-23",
  excerpt: "Subang - Province of Siquijor conducted a coastal cleanup and community food distribution in Lazi ahead of the St. John's Day celebration.",
  body: [
    "Subang - Province of Siquijor brought together its Environmental Affairs and Community Affairs departments for a coastal cleanup and community outreach activity in Lazi on June 23, 2024, ahead of the St. John's Day celebration.",
    "The coastal cleanup covered the shores of Barangays Tigbawan and Catamboan and was led by the SPS Environmental Affairs Department under Director Jaynard Cruz. Volunteers worked to remove litter and debris from the shoreline as part of the chapter's environmental stewardship efforts.",
    "Alongside the cleanup, the SPS Community Affairs Department, led by Director John Blair More J. Omandam, organized food distribution for residents near the Lazi Baywalk.",
    "Subang Executive President Peter John C. Enorio and SPS Provincial Director Dyn Michael M. Lozana were also present during the activities, joining volunteers and chapter leaders in the community effort.",
    "The combined environmental and community activities reflected Subang - Province of Siquijor's efforts to connect environmental responsibility with direct community engagement."
  ],
  image: "/assets/stories/subang-siquijor-coastal-cleanup-community-outreach-lazi-2024.jpg",
  category: "Coastal & Marine Action",
  partner: "Subang - Province of Siquijor"
},
  {
  slug: "subang-siquijor-tignao-outreach-program-2024",
  type: "Project Story",
  title: "Subang - Province of Siquijor Brings Feeding and Environmental Education to Tignao",
  date: "June 22, 2024",
  dateValue: "2024-06-22",
  excerpt: "Subang - Province of Siquijor and the SK of Tignao conducted feeding and educational activities for children and residents in Tignao, Lazi.",
  body: [
    "Subang - Province of Siquijor and the Sangguniang Kabataan of Tignao, Lazi, conducted a community outreach program on June 22, 2024, combining food assistance, children's activities, and environmental and health education.",
    "The morning activity, \"Health in the Heat: Summer Feeding Program,\" was held in Sitio Estrillia and was led by SPS Community Affairs Department Deputy Director Niño Sierras. Children received nutritious meals and participated in games, while Mylene Grace Sumagang facilitated a discussion on staying safe and healthy during periods of high heat.",
    "In the afternoon, the program moved to Sitio Bunacan for \"Feeding Hope for Tomorrow: One Meal at a Time,\" led by SPS Environmental Affairs Department Deputy Director Jarrale G. Jaralve. The activity paired meal distribution with a discussion on environmental stewardship.",
    "The outreach also extended to remote areas within Barangay Tignao, where volunteers distributed food to local residents.",
    "Subang Executive President Peter John C. Enorio and SPS Provincial Director Dyn Michael M. Lozana were among the Subang leaders present during the activities. The initiative demonstrated the chapter's approach of combining direct community support with practical learning and youth participation."
  ],
  image: "/assets/stories/subang-siquijor-tignao-outreach-program-2024.jpg",
  category: "Community Development",
  partner: "Sangguniang Kabataan of Barangay Tignao"
},
  {
  slug: "subang-siquijor-joint-maritime-patrol-participation-2024",
  type: "Project Story",
  title: "Subang Participates in Joint Maritime Patrol Operations in Siquijor",
  date: "June 18, 2024",
  dateValue: "2024-06-18",
  excerpt: "Subang representatives joined government agencies and provincial stakeholders during joint maritime patrol operations in Siquijor focused on coastal safety and maritime preparedness.",
  body: [
    "Subang representatives joined government agencies and provincial stakeholders during joint maritime patrol operations in Siquijor on June 18, 2024, supporting a coordinated effort focused on maritime safety and the protection of coastal communities.",
    "The operations were led by the Philippine Coast Guard, with the patrol vessel BRP Cape San Agustin (MRRV-4408) operating under the command of CG Captain George P. Maganto. The Philippine Coast Guard Station in Siquijor coordinated the activity with personnel from the Philippine National Police and Armed Forces of the Philippines.",
    "Provincial partners included the Provincial Disaster and Risk Reduction Management Office and the Provincial Youth Development Office. Their participation reflected the broader role of coordination and preparedness in responding to risks affecting coastal communities.",
    "Representing Subang were Executive President Peter John C. Enorio and Subang - Province of Siquijor Education Director Nikki Lois O. Villas. Their participation provided a youth and community development presence in the multi-agency activity.",
    "The joint patrol demonstrated the importance of coordination among government agencies, provincial offices, and community stakeholders in promoting maritime safety and preparedness in Siquijor."
  ],
  image: "/assets/stories/subang-siquijor-joint-maritime-patrol-participation-2024.jpg",
  category: "Coastal & Marine Action",
  partner: "Philippine Coast Guard Station Siquijor"
},
  {
  slug: "subang-microplastic-extraction-training-ctu-barili-2024",
  type: "Project Story",
  title: "Subang Supports Microplastic Extraction Training and Seminar at CTU-Barili",
  date: "May 27-29, 2024",
  dateValue: "2024-05-27",
  excerpt: "A three-day microplastic extraction and isolation training at CTU-Barili brought together faculty and students for hands-on learning in environmental research and microplastic analysis.",
  body: [
    "Cebu Technological University - Barili Campus hosted a three-day Microplastic Extraction and Isolation Training and Seminar from May 27 to 29, 2024, bringing together faculty members and students for practical learning in environmental research.",
    "The activity was organized in collaboration with Mindanao State University - Naawan, the Center for Studies in Biotechnology, the Center for Microplastics Research and Innovation, the Research on Environment and Nanotechnology Laboratory, and Subang.",
    "Faculty members and graduate and undergraduate students from CTU-Barili participated in sessions covering microplastic extraction, density preparation, picking, characterization, and research paper discussions. Resource persons Marybeth Hope Banda, Charmjill Y. Bacsarpa, and Justine Benitez provided technical guidance throughout the training.",
    "The initiative was spearheaded by Dr. Pet Roey L. Pascual, Director of CTU-Barili DOST STRAND-N, together with BIOTECH Center Director Kristy Amor A. Garcia and Subang President Peter John C. Enorio.",
    "Held as part of CTU-Barili Campus' 76th Founding Anniversary activities, the training provided participants with practical exposure to methods relevant to the study of microplastic pollution while strengthening collaboration between academic and community partners."
  ],
  image: "/assets/stories/subang-microplastic-extraction-training-ctu-barili-2024.jpg",
  category: "Environmental Sustainability",
  partner: "Cebu Technological University - Barili Campus"
},
  {
  slug: "subang-barili-food-expo-kalutong-pilipino-2024",
  type: "Project Story",
  title: "Subang and Young Hoteliers Club Celebrate Filipino Food Month Through Barili Food Expo",
  date: "April 30, 2024",
  dateValue: "2024-04-30",
  excerpt: "The Barili Food Expo brought more than 100 students together at CTU-Barili to celebrate Filipino culinary heritage and showcase local food products and creations.",
  body: [
    "Filipino culinary heritage took center stage at Cebu Technological University - Barili Campus on April 30, 2024, as students gathered for the Barili Food Expo: \"Kalutong Pilipino, Lakas ng Kabataang Makabago.\"",
    "Held from 1:00 PM to 5:00 PM, the event was organized by the Subang Community Affairs Department and the Young Hoteliers Club as part of Filipino Food Month celebrations. More than 100 students participated in the expo.",
    "The event featured a range of Filipino food products and creations, including bibingka from Barangay Mantalongon, goat milk ice cream, and tilapia fillet. The displays provided students with an opportunity to explore local ingredients and culinary traditions.",
    "The activity was supported by Dhodz Pizza, Tolit's D'lights, C&G Printing Services, JRA Livestock Buyer and Supplier, and Chip-In. Dr. Josephine Taleon also provided assistance with booth setup.",
    "Through the Food Expo, organizers created a space where students could appreciate Filipino food traditions while highlighting the role of young people in keeping local culinary heritage visible and relevant."
  ],
  image: "/assets/stories/subang-barili-food-expo-kalutong-pilipino-2024.jpg",
  category: "Food Security & Sustainable Agriculture",
  partner: "Young Hoteliers Club"
},
  {
  slug: "subang-content-writing-workshop-ctu-barili-2024",
  type: "Project Story",
  title: "Subang Holds Content Writing Workshop at CTU-Barili",
  date: "April 30, 2024",
  dateValue: "2024-04-30",
  excerpt: "Subang's Human Resource Office conducted a content writing workshop at CTU-Barili, equipping students with practical skills in news writing, social media management, and content creation.",
  body: [
    "Students at Cebu Technological University - Barili Campus explored the craft of storytelling and digital communication during a Content Writing Workshop held on April 30, 2024.",
    "Organized by the Subang Human Resource Office under the leadership of SHRO Director Nikki Fe F. Moral, the workshop was themed \"Write and Inspire\" and focused on three areas: news writing, social media management, and content creation.",
    "Subang President Peter John C. Enorio served as the resource speaker, leading sessions on effective content creation and communication across different platforms. The discussions combined practical guidance with exercises designed to help participants develop their writing and digital communication skills.",
    "Participants worked through activities involving news writing, social media content, and content development. The workshop also included pep talks and an immersion activity that allowed participants to apply the lessons in practical scenarios.",
    "The activity reflected Subang's commitment to education and capacity building, particularly in developing young communicators who can use writing and digital media to share stories and information effectively."
  ],
  image: "/assets/stories/subang-content-writing-workshop-ctu-barili-2024.jpg",
  category: "Education & Capacity Building",
  partner: "Cebu Technological University - Barili Campus"
},
  {
  slug: "subang-hilasgasan-coastal-cleanup-mangrove-growing-2024",
  type: "Project Story",
  title: "Subang Leads Coastal Cleanup and Mangrove Growing Activity in Hilasgasan",
  date: "April 20, 2024",
  dateValue: "2024-04-20",
  excerpt: "Subang's Environmental Affairs Department brought together government offices, community leaders, and volunteers for a coastal cleanup and mangrove growing activity in Hilasgasan, Barili.",
  body: [
    "Subang's Environmental Affairs Department led a coastal cleanup and mangrove growing activity in Barangay Hilasgasan, Barili, Cebu, on April 20, 2024, bringing together government offices, community leaders, and volunteers around a shared environmental effort.",
    "The activity was led by SEAD President Peter John C. Enorio in coordination with the Municipal Environment and Natural Resources Office of Barili. Participating offices included the Municipal Agriculturist Office, Bantay Dagat-Barili, the Barili Municipal Fire Station, and the Barili Municipal Police Station, with support from PNP force multipliers from the COMPACT Team.",
    "Barangay Hilasgasan Chairperson Evelyn Rubia also supported the activity, strengthening community participation in the effort to care for the area's coastal environment.",
    "Volunteers and personnel from the participating organizations worked together on the day's cleanup and mangrove-growing activities. Subang Co-adviser Dr. Danny E. Carabio was also present to provide guidance and support.",
    "The activity combined direct environmental action with community engagement, reinforcing the importance of collective responsibility in maintaining coastal ecosystems and supporting long-term environmental sustainability in Barili."
  ],
  image: "/assets/stories/subang-hilasgasan-coastal-cleanup-mangrove-growing-2024.jpg",
  category: "Coastal & Marine Action",
  partner: "Municipal Environment and Natural Resources Office of Barili"
},
  {
  slug: "subang-negros-oriental-siquijor-leadership-workshop-planning-2024",
  type: "Project Story",
  title: "Subang - Negros Oriental and Siquijor Leaders Convene for Youth Leadership and Activity Planning",
  date: "April 20, 2024",
  dateValue: "2024-04-20",
  excerpt: "Subang leaders and local youth stakeholders gathered in Lazi, Siquijor for a leadership workshop and activity planning session focused on youth participation and community initiatives.",
  body: [
    "Subang - Negros Oriental and local youth leaders in Siquijor convened in Lazi on April 20, 2024, for a leadership workshop and activity planning session designed to strengthen youth leadership and develop initiatives responsive to local needs.",
    "The activity was spearheaded by Provincial Director Dyn Michael M. Lozana and brought together youth leaders, educators, and community stakeholders. Among the participants was Georgehene Tabuyok, Sangguniang Kabataan Chairperson of Barangay Tignao, Lazi, Siquijor.",
    "The workshop featured discussions and activities focused on leadership, civic engagement, teamwork, creativity, and critical thinking. Participants also worked through activity-planning exercises to identify possible youth-centered initiatives for Siquijor.",
    "Proposed activities included environmental conservation projects and skills development workshops, reflecting the participants' interest in creating opportunities for young people to contribute to their communities.",
    "The session strengthened coordination between Subang leaders and local stakeholders while providing a space for youth to contribute ideas to future activities in Siquijor."
  ],
  image: "/assets/stories/subang-negros-oriental-siquijor-leadership-workshop-planning-2024.jpg",
  category: "Youth Leadership & Participation",
  partner: "Local youth leaders and stakeholders in Siquijor"
},
  {
  slug: "subang-negros-oriental-siquijor-strategic-planning-2024",
  type: "Project Story",
  title: "Subang - Negros Oriental and Siquijor Chapter Sets Direction Through Strategic Planning",
  date: "April 6, 2024",
  dateValue: "2024-04-06",
  excerpt: "Subang - Negros Oriental and Subang - Province of Siquijor convened for strategic planning and orientation, outlining community-based initiatives and educational activities for the year.",
  body: [
    "Subang - Negros Oriental and Subang - Province of Siquijor came together on April 6, 2024, in Siquijor for a strategic planning and orientation session focused on strengthening chapter coordination and shaping upcoming initiatives.",
    "The session was led by Subang - Negros Oriental Provincial Director Dyn Michael M. Lozana, together with Subang - Province of Siquijor Provincial Director Jehan Joane Jumalon. Discussions centered on the chapters' direction, leadership, and opportunities to expand community-based work and educational activities.",
    "A key part of the planning was the identification of four community-based initiatives targeted for implementation during the second and third quarters of 2024. The session also outlined plans for a school-to-school workshop series intended to support learning and collaboration among schools in Siquijor.",
    "Beyond setting project priorities, the gathering provided space for participants to exchange ideas, develop plans, and strengthen coordination between the two provincial chapters. The discussions emphasized collaboration, strategic planning, and meaningful youth participation.",
    "The session marked an important planning point for Subang's work in Negros Oriental and Siquijor, establishing a shared direction for initiatives to be developed throughout the year."
  ],
  image: "/assets/stories/subang-negros-oriental-siquijor-strategic-planning-2024.jpg",
  category: "Youth Leadership & Participation",
  partner: "Subang - Negros Oriental and Subang - Province of Siquijor"
},
  {
  slug: "subang-international-zero-waste-day-coastal-cleanup-lazi-2024",
  type: "Project Story",
  title: "Subang Volunteers Lead Coastal Cleanup for International Zero Waste Day in Lazi",
  date: "March 30, 2024",
  dateValue: "2024-03-30",
  excerpt: "Subang volunteers conducted a coastal cleanup in Simacolong and Minalulan, Lazi, Siquijor in observance of International Zero Waste Day.",
  body: [
    "Subang volunteers conducted a coastal cleanup along the shores of Barangays Simacolong and Minalulan in Lazi, Siquijor on March 30, 2024 in observance of International Zero Waste Day.",
    "The activity was led by Subang President Peter John C. Enorio, together with Subang Community Affairs Department Deputy Director Jerecho Jose P. Sumalpong and Subang - Negros Oriental Provincial Director Dyn Michael M. Lozano.",
    "Volunteers collected various forms of waste that had accumulated along the shoreline, including plastic bottles, cans, cellophane plastics, and cigarette packaging. The activity focused on removing litter from the coastal environment while drawing attention to the importance of responsible waste management.",
    "International Zero Waste Day provides an opportunity for communities to reflect on waste generation, consumption, and the need for more sustainable approaches to managing resources. The coastal cleanup translated that broader message into direct action at the local level.",
    "For Subang volunteers, the activity was also an opportunity to strengthen community-based environmental stewardship in Siquijor. By working directly along the shoreline, participants contributed to the immediate improvement of the coastal environment while promoting greater awareness of the effects of unmanaged waste.",
    "The cleanup formed part of Subang's continuing environmental work across communities, demonstrating how volunteer action can support cleaner public spaces and encourage more responsible relationships with local ecosystems."
  ],
  image: "/assets/stories/subang-international-zero-waste-day-coastal-cleanup-lazi-2024.jpg",
  category: "Waste Management & Circularity",
  partner: "Subang - Siquijor and Subang - Negros Oriental"
},
  {
  slug: "subang-world-water-day-cleanup-ctu-barili-2024",
  type: "Project Story",
  title: "Subang Environmental Affairs Department Leads World Water Day Cleanup at CTU-Barili",
  date: "March 22, 2024",
  dateValue: "2024-03-22",
  excerpt: "Subang's Environmental Affairs Department led a cleanup and restoration activity at CTU-Barili's well and spring in observance of World Water Day 2024.",
  body: [
    "In observance of World Water Day on March 22, 2024, Subang's Environmental Affairs Department led a cleanup and restoration activity at a well and spring at Cebu Technological University - Barili Campus.",
    "The initiative was led by SEAD Vice-President Rodney Joseph B. Sundo and brought together volunteers and representatives from different Subang departments, including President Peter John C. Enorio, Executive Vice-President Krista Bicada, Community Affairs Vice-President Joshua Ray Calago, Community Development Vice-President Mahlah Cuizon, Community Affairs Deputy Director Jerecho Sumalpong, SEAD Deputy Director Augustin Tapinit, SEAD Junior Environmental Advocate Crestine Lendio, SMFD Marketing Officer Danicah Coca, SED Junior A+ Advocate Jedi Guillano, SCAD Junior Mission Volunteer Sopia Baritua, and SCD Junior Staff Maekaila Ozon.",
    "Participants worked to clear accumulated waste and restore the surrounding area of the campus's water sources. The activity provided a practical response to concerns around water-source protection while engaging volunteers in direct environmental stewardship.",
    "The cleanup complemented Subang's broader environmental work at CTU-Barili, including riparian restoration, bamboo propagation, and biodiversity documentation. Together, these activities reflected an approach that treats water sources and surrounding ecosystems as interconnected parts of campus environmental management.",
    "The World Water Day activity reinforced the importance of protecting local water sources through regular maintenance, responsible waste management, and sustained community participation."
  ],
  image: "/assets/stories/subang-world-water-day-cleanup-ctu-barili-2024.jpg",
  category: "Coastal & Marine Action",
  partner: "Cebu Technological University - Barili Campus"
},
  {
  slug: "subang-women-breast-cancer-awareness-microbial-composting-2024",
  type: "Project Story",
  title: "Subang and CTU-Barili Empower Women Through Breast Cancer Awareness and Microbial Composting",
  date: "March 20, 2024",
  dateValue: "2024-03-20",
  excerpt: "Subang's Community Affairs Department and CTU-Barili combined breast cancer awareness with microbial composting and livelihood training for women from the Dakit Tubod Farmers Association.",
  body: [
    "Subang Community Affairs Department, in collaboration with Cebu Technological University - Barili Campus, conducted a breast cancer awareness and livelihood initiative on March 20, 2024 as part of the Women's Month celebration.",
    "The activity brought together women from the Dakit Tubod Farmers Association in Barili, Cebu for a Breast Cancer Awareness Symposium followed by practical training in microbial composting.",
    "The awareness session was delivered by Ruby Ann Munalem, a Junior Mission Volunteer of the Subang Community Affairs Department. The discussion focused on breast cancer awareness and the importance of early detection and prevention, providing participants with information they could bring back to their families and communities.",
    "The second component of the activity introduced microbial composting as a practical livelihood and environmental management skill. Under the guidance of Subang Co-Adviser Dr. Danny E. Carabio, participants learned how organic waste can be processed through microbial composting to produce fertilizer.",
    "The training connected environmental sustainability with livelihood development by demonstrating a practical approach to waste recovery that can produce a useful agricultural input. Starter kits were also provided to beneficiaries to support their continued application of the knowledge gained during the activity.",
    "The initiative was supported by CTU-Barili Extension Office Director Dr. Clea Ann V. Corsiga, Gender and Development Office Director Mary Grace Flores, and CTU-Barili Campus Director Dr. Romeo C. Lepiten. Subang Community Affairs Department Vice-President Joshua Ray P. Calago and Deputy Director Jerecho Jose P. Sumalpong led the Subang team, with support from volunteers from other departments.",
    "By bringing together health awareness, environmental education, and practical livelihood skills, the activity demonstrated a community development approach centered on knowledge, participation, and opportunities for women to apply new skills within their communities."
  ],
  image: "/assets/stories/subang-women-breast-cancer-awareness-microbial-composting-2024.jpg",
  category: "Education & Capacity Building",
  partner: "Cebu Technological University - Barili Campus"
},
  {
  slug: "subang-rabies-awareness-vaccination-drive-2024",
  type: "Project Story",
  title: "Subang Community Affairs Department Supports Rabies Awareness and Free Vaccination Drive",
  date: "March 19-20, 2024",
  dateValue: "2024-03-19",
  excerpt: "Subang's Community Affairs Department joined partner organizations in a two-day rabies awareness symposium and free anti-rabies vaccination drive for pet owners in Barili, Cebu.",
  body: [
    "Subang Community Affairs Department joined partner organizations in conducting a Rabies Awareness Symposium and Free Anti-Rabies Vaccination Drive at Cebu Technological University - Barili Campus on March 19 and 20, 2024.",
    "The initiative was co-presented by the Future Science and Technology Leaders of the Philippines CTU-Barili, Society for the Advancement of Veterinary Education and Research CTU Chapter, Veterinary Students Society, Veterinary Medicine Clinicians Club, Carcar City Veterinary Office, and the Office of the Municipal Agriculturist of the Local Government Unit of Barili.",
    "Held under the theme \"Rabies-free na Pusa't Aso, Kaligtasan ng Pamilyang Pilipino,\" the activity brought together students, pet owners, and residents from Barangay Cagay and Barangay Kalubihan in Barili.",
    "The symposium provided participants with information about rabies, its transmission, prevention, and the importance of timely vaccination. Veterinary professionals and student organizations contributed to the educational component of the activity, helping pet owners better understand their role in preventing the spread of the disease.",
    "The vaccination component provided free anti-rabies vaccination for eligible pets, connecting public awareness with a practical preventive measure.",
    "Through the initiative, Subang's Community Affairs Department contributed to a collaborative effort linking education, animal welfare, and community health. The activity demonstrated how partnerships among student organizations, veterinary groups, government offices, and community stakeholders can address issues that affect both people and animals."
  ],
  image: "/assets/stories/subang-rabies-awareness-vaccination-drive-2024.jpg",
  category: "Community Development",
  partner: "FSTLP CTU-Barili, SAVER CTU Chapter, VETSS, VMCC, Carcar City Veterinary Office, and LGU Barili"
},
  {
  slug: "subang-bamboo-propagation-project-ctu-barili-2024",
  type: "Project Story",
  title: "Subang Bamboo Propagation Project Advances Environmental Restoration at CTU-Barili",
  date: "March 2, 2024",
  dateValue: "2024-03-02",
  excerpt: "Subang's Environmental Affairs Department continued its bamboo propagation work at CTU-Barili, supporting campus greening and long-term environmental restoration.",
  body: [
    "Subang's Environmental Affairs Department continued its bamboo propagation work at Cebu Technological University - Barili Campus on March 2, 2024, building on the organization's growing environmental restoration efforts within the university.",
    "The initiative was led by SEAD Vice-President Rodney Joseph B. Sundo and SEAD Deputy Director Augustin P. Tapinit, with the participation of Subang President Peter John C. Enorio, Community Affairs Deputy Director Jerecho Jose P. Sumalpong, Community Affairs Associate Director Roland Joshua C. Carbero, SEAD Junior Environmental Advocate Reinz Laurence S. Tolentino, and SED Junior A+ Advocate Cedrick B. Parojinog.",
    "The bamboo propagation project supported the development of planting materials for continued environmental work at the campus. Bamboo was identified as a practical component of the organization's broader efforts in campus greening, restoration, and environmental stewardship.",
    "The activity also provided volunteers with direct experience in environmental work, strengthening their participation in a project that connects propagation, planting, and long-term care of vegetation.",
    "The March activity formed part of Subang's continuing environmental work at CTU-Barili, following the organization's first riparian project launched in December 2023 and subsequent efforts to document and protect the campus ecosystem."
  ],
  image: "/assets/stories/subang-bamboo-propagation-project-ctu-barili-2024.jpg",
  category: "Environmental Sustainability",
  partner: "Cebu Technological University - Barili Campus"
},
  {
  slug: "subang-geo-tagging-native-trees-ctu-barili-2024",
  type: "Project Story",
  title: "Subang Eco-Pioneers Map Native Trees Through Geo-Tagging at CTU-Barili",
  date: "February 14, 2024",
  dateValue: "2024-02-14",
  excerpt: "Subang conducted a two-day geo-tagging initiative at CTU-Barili to document native trees and build a more detailed inventory of the campus's natural resources.",
  body: [
    "Subang Philippines conducted a two-day geo-tagging initiative at Cebu Technological University - Barili Campus beginning February 14, 2024, focusing on documenting native trees and strengthening the organization's understanding of the campus ecosystem.",
    "The project was led by Subang Co-Adviser Dr. Danny E. Carabio, with participation from Subang President Peter John C. Enorio, Environmental Affairs Vice-President Rodney Joseph Sundo, Community Affairs Deputy Director Jerecho Jose Sumalpong, Associate Director Roland Joshua Carbero, Human Resource Officer II Nikki Fe Moral, Junior Environmental Advocates Cheryl Rama and Gissa Mae Castino, and other participating volunteers.",
    "The team focused on identifying and geo-tagging native trees within the campus, including Kamagong or Mabolo (Diospyros blancoi) and Breadfruit (Artocarpus altilis). The activity sought to create a more accurate record of trees within the campus and strengthen awareness of its natural resources.",
    "The collected information was intended for submission to the Department of Environment and Natural Resources, providing a potential reference for broader environmental documentation and conservation efforts.",
    "The geo-tagging activity complemented Subang's ongoing environmental work at CTU-Barili, including its riparian restoration and bamboo propagation initiatives. By combining field-based environmental action with documentation, the project demonstrated the value of understanding and recording local biodiversity as part of long-term stewardship."
  ],
  image: "/assets/stories/subang-geo-tagging-native-trees-ctu-barili-2024.jpg",
  category: "Environmental Sustainability",
  partner: "Cebu Technological University - Barili Campus"
},
  {
  slug: "subang-succor-lapu-lapu-relief-turnover-2023",
  type: "Press Release",
  title: "Subang Succor Lapu-Lapu Completes Turnover of Relief Goods and More Than PHP1 Million in Donations",
  date: "December 24, 2023",
  dateValue: "2023-12-24",
  excerpt: "Subang Succor Lapu-Lapu completed the turnover of relief goods and a monetary donation exceeding PHP1 million for families affected by the December 12, 2023 fire in Barangay Pusok.",
  body: [
    "Subang Philippines, through its Community Affairs Department, completed the official turnover of relief goods and monetary donations gathered through Subang Succor Lapu-Lapu on December 24, 2023 for families affected by a fire in Barangay Pusok, Lapu-Lapu City on December 12.",
    "The donation drive brought together six participating Sangguniang Kabataan Federations from Dumanjug, Barili, Aloguinsan, Pinamungajan, the City of Toledo, and Balamban, together with the Guild of Enthusiastic Agriculturists of Cebu Technological University - Barili Campus.",
    "The in-kind donations turned over to affected families included 14 assorted grocery boxes, eight boxes of mineral water, three sacks of rice, three bags of towels, and one bag and sack of hygiene kits, along with other essential items gathered during the campaign.",
    "Separately from the donated goods, the City of Toledo contributed a monetary donation amounting to more than PHP1 million. The financial assistance provided additional support that could be directed toward the immediate needs of affected families.",
    "The turnover marked the culmination of the donation drive and demonstrated how youth organizations, student groups, and community partners can mobilize resources in response to communities affected by emergencies.",
    "Subang Succor Lapu-Lapu reflected Subang Philippines' commitment to community service and volunteer-led action, bringing together different organizations to provide practical assistance during a difficult period for affected families."
  ],
  image: "/assets/press/subang-succor-lapu-lapu-relief-turnover-2023.jpg",
  category: "Community Development",
  partner: "Participating SK Federations and Guild of Enthusiastic Agriculturists"
},
  {
  slug: "subang-first-riparian-project-ctu-barili-2023",
  type: "Project Story",
  title: "Subang Launches Its First Riparian Project at CTU-Barili",
  date: "December 2, 2023",
  dateValue: "2023-12-02",
  excerpt: "Subang launched its first riparian project at the Cebu Technological University - Barili Campus River, using bamboo planting to support riverbank restoration and environmental sustainability.",
  body: [
    "Subang Philippines launched its first riparian project on December 2, 2023 at the river of Cebu Technological University - Barili Campus, beginning a focused effort to strengthen the ecological condition of the riverbank through bamboo planting.",
    "Led by the Subang Environmental Affairs Department, the initiative centered on establishing bamboo along the riparian zone of the campus river. The project was designed to contribute to the restoration and protection of the river edge while creating a living landscape that supports the broader environmental condition of the campus.",
    "Riparian areas form an important transition between land and waterways. Maintaining vegetation along these areas can help protect riverbanks and strengthen the ecological functions of waterways. For Subang, the project provided an opportunity to translate environmental advocacy into a long-term, hands-on restoration effort.",
    "The initiative also established an early foundation for Subang's subsequent environmental activities at CTU-Barili, including bamboo propagation, tree growing, site maintenance, geo-tagging, and water-source conservation.",
    "As Subang's first riparian project, the initiative marked an important step in the organization's environmental sustainability work. What began along the CTU-Barili river would continue through succeeding activities focused on restoring vegetation, engaging students, and encouraging practical environmental stewardship within the university community."
  ],
  image: "/assets/stories/subang-first-riparian-project-ctu-barili-2023.jpg",
  category: "Environmental Sustainability",
  partner: "Cebu Technological University - Barili Campus"
},
  {
  slug: "subang-siquijor-film-camp-2023",
  type: "Project Story",
  title: "Subang Joins Siquijor Film Camp 2023",
  date: "July 3-7, 2023",
  dateValue: "2023-07-03",
  excerpt: "Subang representatives participated in the Siquijor Film Camp 2023, gaining exposure to filmmaking through workshops led by established practitioners from the Philippine film industry.",
  body: [
    "Subang Communications Department representatives participated in the Siquijor Film Camp 2023 organized by the Department of Trade and Industry in Siquijor from July 3 to 7, 2023.",
    "The film camp brought together aspiring filmmakers for a series of learning opportunities led by practitioners with experience across Philippine film and television. Among the featured industry personalities were Director Avel Sunpongco, known for his work on Darna; Director Earl Bontuyan, associated with Sa Ilalim ng Tulay; cinematographer Neil Daza, a recipient of the Gawad Urian Award for Cinematography; and Fausto Barnedo Jr., known for his involvement with Survivor Philippines 2008.",
    "Subang President Peter John C. Enorio and Siquijor and Negros Oriental Provincial Director Dyn Michael M. Lozana represented the organization during the activity.",
    "Participation in the film camp provided Subang's communications representatives with an opportunity to learn from established practitioners and further develop their understanding of filmmaking, storytelling, and visual communication.",
    "The experience also contributed to Subang's continuing use of media and communications as tools for documenting community work, amplifying youth voices, and telling stories of local action."
  ],
  image: "/assets/stories/subang-siquijor-film-camp-2023.jpg",
  category: "Education & Capacity Building",
  partner: "Department of Trade and Industry - Siquijor"
},
  {
  slug: "subang-when-we-care-water-coastal-action-hilasgasan-2023",
  type: "Project Story",
  title: "Subang Joins When We Care Movement's Water and Coastal Action in Hilasgasan",
  date: "June 2, 2023",
  dateValue: "2023-06-02",
  excerpt: "Subang joined the When We Care Movement's Da VetMed's 1n Action H2O campaign in Hilasgasan, Barili, Cebu, combining water education, coastal cleanup, and mangrove planting.",
  body: [
    "Subang joined the When We Care Movement's Da VetMed's 1n Action H2O campaign on June 2, 2023 in Barangay Hilasgasan, Barili, Cebu, bringing together student volunteers and community members for activities focused on water awareness and environmental protection.",
    "The program, hosted by Vein Jodaina Licayan together with Alexis Kimberly Carreon and Lourfamay Dologan, opened with a briefing for participating students and an orientation on the day's activities. The organizers also recognized the partnership between Subang and the When We Care Movement by inviting Subang President Peter John C. Enorio and Vice President for Environmental Affairs Landyrl Turtoga to take part in the program.",
    "Enorio emphasized the importance of protecting and preserving water sources and marine ecosystems, reinforcing the connection between water security and environmental responsibility.",
    "Following the program, student volunteers participated in a beach cleanup, working in teams assigned to different portions of the coastline. The activity was followed by mangrove planting in the afternoon once the designated planting site reached the conditions required for cultivation.",
    "The initiative demonstrated how environmental education can be paired with direct community action. Through its partnership with the When We Care Movement and the support of the Barangay Hilasgasan leadership under Barangay Captain Evelyn Rubia, Subang contributed to a community-based effort to promote responsible stewardship of water and coastal resources."
  ],
  image: "/assets/stories/subang-when-we-care-water-coastal-action-hilasgasan-2023.jpg",
  category: "Coastal & Marine Action",
  partner: "When We Care Movement"
},
  {
  slug: "subang-youth-perspective-in-action-resilient-communities-2026",
  type: "Press Release",
  title: "Subang Philippines Holds Youth Perspective in Action Conversation on Resilient, Safe, and Sustainable Communities",
  date: "August 7, 2026",
  dateValue: "2026-08-07",
  excerpt: "Subang Philippines brought together three young leaders for a conversation on disaster preparedness, lifesaving, and sustainable community design through Youth Perspective in Action.",
  body: [
    "Subang Philippines brought together three young leaders for Youth Perspective in Action, a conversation focused on building resilient, safe, and sustainable communities through youth participation and practical knowledge.",
    "The session explored three complementary perspectives on community resilience, covering community-based disaster risk reduction and management, lifesaving, and sustainable community design.",
    "Subang Philippines Founder & National Executive President Peter John C. Enorio shared perspectives on empowering communities through community-based disaster risk reduction and management. A Philippine Climate and Disaster Resilience Champion in 2025, Enorio discussed the role of young people in strengthening community preparedness and resilience.",
    "Yogi Christ P. Agan, a Philippine Life Saving responder, brought the perspective of youth involvement in lifesaving and emergency response. His participation highlighted the importance of practical skills and readiness in efforts to protect lives during emergencies.",
    "Raf B. Jimenez, a Bachelor of Landscape Architecture student at the University of San Carlos, contributed perspectives on sustainable and resilient community design, connecting the role of young professionals and students with the way communities are planned and shaped.",
    "The conversation was moderated by Jellian Macadildig and brought together different areas of youth expertise around a shared focus on community resilience.",
    "Youth Perspective in Action reflects Subang Philippines' approach to youth participation: creating spaces where young people can share practical knowledge, learn from one another, and connect their fields of interest with real community needs."
  ],
  image: "/assets/press/subang-youth-perspective-in-action-resilient-communities-2026.jpg",
  category: "Youth Leadership & Participation"
},
  {
  slug: "subang-coastal-cleanup-mabuhay-beach-siquijor-2026",
  type: "Project Story",
  title: "Subang Philippines Conducts Coastal Cleanup at Mabuhay Beach in Siquijor",
  date: "August 6, 2026",
  dateValue: "2026-08-06",
  excerpt: "Subang Philippines volunteers conducted a coastal cleanup at Mabuhay Beach in Barangay Canal, Siquijor, supporting marine environmental protection through community action.",
  body: [
    "Subang Philippines conducted a coastal cleanup at Mabuhay Beach in Barangay Canal, Siquijor, Siquijor on August 6, 2026, bringing volunteers together for a hands-on effort to address marine litter along the shoreline.",
    "The activity was spearheaded by Subang Philippines National Executive President Peter John C. Enorio, together with Subang - CTU Vice President for Community Affairs Yogi Christ P. Agan, Subang - USC President Raf B. Jimenez, and volunteer Jellian Macadildig.",
    "The team collected marine litter along the shoreline and ensured that the gathered waste was properly disposed of, contributing to a cleaner coastal environment.",
    "The activity demonstrates how volunteer-led environmental action can create opportunities for young people to participate directly in protecting local ecosystems. It also strengthens Subang Philippines' continuing work in coastal and marine action, environmental responsibility, and community volunteerism.",
    "Through activities in local communities, Subang Philippines continues to encourage young people to translate environmental awareness into practical action."
  ],
  image: "/assets/stories/subang-coastal-cleanup-mabuhay-beach-siquijor-2026.jpg",
  category: "Coastal & Marine Action",
  partner: "Subang - Siquijor"
},
  {
  slug: "subang-president-dost-7-regional-science-technology-innovation-week-2026",
  type: "Project Story",
  title: "Subang President Participates in DOST-7 Regional Science, Technology, and Innovation Week 2026",
  date: "July 13-15, 2026",
  dateValue: "2026-07-13",
  excerpt: "Subang Philippines National Executive President Peter John C. Enorio participated in the 2026 Regional Science, Technology, and Innovation Week of DOST Central Visayas in Cebu City.",
  body: [
    "Subang Philippines National Executive President Peter John C. Enorio participated in the 2026 Regional Science, Technology, and Innovation Week of the Department of Science and Technology Central Visayas, held from July 13 to 15, 2026 in Cebu City.",
    "The three-day regional celebration brought together researchers, innovators, government agencies, industry leaders, academic institutions, and youth advocates around discussions and activities related to science, technology, and innovation for regional development.",
    "During the event, Enorio participated in key activities including the Regional Science and Technology Summit, Research and Development Conference, Innovation and Startup Forum, technology exhibits, and innovation showcases. Discussions also covered emerging technologies, climate resilience, disaster risk reduction, and sustainable development.",
    "Participation in the regional event provided an opportunity to engage with developments in science, technology, and innovation and to connect these areas with Subang Philippines' continuing work in sustainability, resilience, youth participation, and community development.",
    "The organization continues to promote opportunities for young people to engage with science, innovation, and collaborative action as part of efforts to contribute to resilient and future-ready communities."
  ],
  image: "/assets/stories/subang-president-dost-7-regional-science-technology-innovation-week-2026.jpg",
  category: "Education & Capacity Building",
  partner: "DOST Central Visayas"
},
  {
  slug: "subang-founder-top-50-bagani-sibol-fellows-2026",
  type: "Press Release",
  title: "Subang Founder Selected Among Top 50 BAGANI Fellows Nationwide",
  date: "May 2, 2026",
  dateValue: "2026-05-02",
  excerpt: "Subang Philippines Founder & National Executive President Peter John C. Enorio has been selected as one of the Top 50 fellows nationwide for the BAGANI Fellowship SIBOL Cohort under the Development Academy of the Philippines.",
  body: [
    "Subang Philippines announces that its Founder & National Executive President, Peter John C. Enorio, has been selected as one of the Top 50 fellows nationwide for the BAGANI Fellowship SIBOL Cohort under the Development Academy of the Philippines.",
    "The BAGANI Fellowship, also known as the Rising Leaders Development Program, is a fully funded, one-month intensive program that brings together young leaders from across the Philippines. The program focuses on strengthening competencies in governance, ethical leadership, systems thinking, and public service through structured mentorship, peer collaboration, and innovation project development.",
    "Enorio was selected through a competitive national process. The fellowship provides an opportunity for participants to further develop their leadership and public service competencies while working alongside other emerging leaders from across the country.",
    "As Founder & National Executive President of Subang Philippines, Enorio has led initiatives focused on environmental restoration, climate education, food security, youth participation, and community development across Central Visayas and the Negros Island Region.",
    "For Subang Philippines, the fellowship represents an opportunity to further connect community-based volunteer action with broader approaches to governance, sustainability, and public service. The organization looks forward to drawing on the learning and experiences gained through the program to strengthen its continuing work with young people, communities, and partners.",
    "The selection also highlights Subang Philippines' continuing emphasis on developing young leaders who engage in practical community action and contribute to sustainable and resilient communities."
  ],
  image: "/assets/press/subang-founder-top-50-bagani-sibol-fellows-2026.jpg",
  category: "Youth Leadership & Participation",
  partner: "Development Academy of the Philippines"
},
  {
  slug: "subang-ctu-bamboo-propagation-graduating-council-2026",
  type: "Project Story",
  title: "Subang - CTU Conducts Bamboo Propagation Activity with the CTU-Barili Graduating Council",
  date: "April 10, 2026",
  dateValue: "2026-04-10",
  excerpt: "Subang - CTU and the CTU-Barili Graduating Council joined a hands-on bamboo propagation activity supporting campus environmental sustainability and ecosystem restoration.",
  body: [
    "Subang - CTU Chapter volunteers and the officers of the CTU-Barili Graduating Council for Batch 2025-2026 carried out a bamboo propagation activity at Cebu Technological University - Barili Campus, continuing collaborative efforts to strengthen environmental sustainability within the university.",
    "The activity was led by Subang Philippines Founder & National Executive President Peter John C. Enorio, who also served as President of the Graduating Council, alongside Subang - CTU Chapter volunteer interns Yogi Christ P. Agan, Jannah T. Sobiono, Karis Philomine R. Palomar, Shyrra Divine H. Legaspino, and Rod Santiago Lebumfacil Jr.",
    "Through hands-on participation, the activity engaged student leaders in practical environmental action while supporting ongoing bamboo propagation and ecosystem restoration efforts on campus.",
    "The activity reflects the value of institutional collaboration in creating opportunities for students to participate directly in sustainability initiatives and contribute to environmental action within their university community."
  ],
  image: "/assets/stories/subang-ctu-bamboo-propagation-graduating-council-2026.jpg",
  category: "Environmental Sustainability",
  partner: "CTU-Barili Graduating Council"
},
  {
  slug: "ctu-dumanjug-research-management-design-thinking-workshop-2025",
  type: "Project Story",
  title: "CTU-Dumanjug Faculty Engage in Workshop on Research Management and Design Thinking",
  date: "July 24, 2025",
  dateValue: "2025-07-24",
  excerpt:
    "CTU-Dumanjug faculty members participated in a workshop on research management and design thinking as part of the campus's strategic planning activities.",
  body: [
    "Cebu Technological University - Dumanjug Extension Campus conducted a workshop on adapting research management and design thinking on July 24, 2025, as part of its three-day strategic planning activity held in Argao, Cebu.",
    "The session focused on strengthening the university's Research, Innovation, Development, and Extension agenda. Dr. Pet Roey L. Pascual, CTU Vice President for Research and Development and Adviser of Subang, led the workshop and introduced participants to the application of the Design Thinking and Innovation Framework in research conceptualization and target setting.",
    "Subang Philippines President and CTU-Barili Campus SSG President Peter John C. Enorio facilitated the Design Thinking segment, with support from Subang - CTU Chapter Volunteer Intern Miles Wilven Ayuban.",
    "Faculty members of the CTU-Dumanjug Extension Campus participated in the workshop, which aimed to strengthen research capabilities and encourage innovation as part of institutional planning."
  ],
  image:
    "/assets/stories/ctu-dumanjug-research-management-design-thinking-workshop-2025.jpg",
  category: "Education & Capacity Building",
  partner: "CTU-Dumanjug Extension Campus"
},

{
  slug: "subang-president-moderates-pagtanaw-2050-forum-2025",
  type: "Project Story",
  title: "Subang President Moderates Key Forum at Visayas Seminar on PAGTANAW 2050",
  date: "July 29, 2025",
  dateValue: "2025-07-29",
  excerpt:
    "Subang Philippines President Peter John C. Enorio moderated the open forum and couch session during the Visayas Island Seminar on PAGTANAW 2050 at CTU Main Campus.",
  body: [
    "Subang Philippines President Peter John C. Enorio served as moderator during the Visayas Island Seminar on PAGTANAW 2050 held on July 29, 2025, at the Cebu Technological University Main Campus Gymnasium.",
    "Organized by the Department of Science and Technology Region VII, the Philippine Association for the Advancement of Science and Technology, and Cebu Technological University, the seminar brought together experts, policymakers, and regional stakeholders under the theme 'Infrastructure, Energy, and Water Security Outlook: Moving Forward to PAGTANAW 2050.'",
    "The program opened with welcome remarks from Dr. Pet Roey L. Pascual, CTU Vice President for Research and Development and Subang Adviser, delivered on behalf of CTU President Dr. Joseph C. Pepito. DOST-VII OIC-Regional Director Dr. Tristan L. Abando followed with opening remarks emphasizing the importance of localizing the PAGTANAW 2050 foresight framework. Prof. Fortunato T. de la Peña, President of PhilAAST and former DOST Secretary, formally opened the technical discussions.",
    "Enorio moderated the open forum and couch session, facilitating exchanges between speakers, discussants, and participants on energy, infrastructure, urban transport, and housing. The discussion also highlighted the importance of connecting science-based foresight with community realities and long-term resilience.",
    "The technical sessions featured Dr. Danilo Jaque of Hydronet Consultants, Inc. on the energy-water nexus; Engr. Augusto 'Jay-Ar' Reynes of the Clean Energy Advocates Association of the Philippines, Inc. on energy security; Architect Joseph Michael Espina, former Head of the Cebu City Planning and Development Office, on infrastructure outlook; and Dr. Jonathan C. Maglasang and Engr. Hana Astrid Canseco-Tunacao of CTU Main Campus College of Engineering on urban and maritime transport and housing.",
    "Dr. Diana L. Ignacio, Assistant Secretary for Administrative and Legal Affairs of the Department of Science and Technology, delivered the synthesis and closing message, encouraging continued collaboration between science and society.",
    "Also in attendance were Subang - CTU Chapter President Shaina Faith D. Visorro, Subang - CTU Chapter Volunteer Intern Miles Wilven Ayuban, and CTU students Brylle Bryan Lauglaug and Baby Seth E. Villatima."
  ],
  image:
    "/assets/stories/subang-president-moderates-pagtanaw-2050-forum-2025.jpg",
  category: "Youth Leadership & Participation",
  partner: "DOST Region VII, PhilAAST, and CTU"
},

{
  slug: "primo-villegas-first-agro-fair-2025",
  type: "Project Story",
  title: "Primo Villegas Elementary School Holds First Agro Fair",
  date: "July 30, 2025",
  dateValue: "2025-07-30",
  excerpt:
    "Primo Villegas Elementary School held its first Agro Fair in Cagay, Barili, bringing together families, educators, and partners to promote food and nutrition security.",
  body: [
    "Primo Villegas Elementary School in Cagay, Barili, Cebu held its First Agro Fair 2025 on June 30, 2025, as part of the school's celebration of Nutrition Month and its theme, 'Food and Nutrition Security maging Priority! Sapat na Pagkain, Karapatan Natin!'",
    "The activity brought together parents, educators, school leaders, and community partners in a showcase of agricultural products and sustainable food practices. The fair was spearheaded by School Principal Mercedita B. Marinay in collaboration with School Parents and Teachers Association President Ma. Jumilie B. Carreon, the School Governance Council, and SPTA officials.",
    "Peter John C. Enorio, Subang Philippines President, and Shaina Faith D. Visorro, Subang - CTU Chapter President, served as members of the judging panel. They were joined by volunteers Dennis B. Bendulo and Crestine Lendio and Volunteer Intern Miles Wilven Ayuban.",
    "The Agro Fair featured fruits, vegetables, herbs, root crops, and homemade products prepared by parents of enrolled learners. The activity highlighted the connection between agriculture, education, nutrition, and community participation.",
    "During the activity, Enorio discussed the relationship between adequate nutrition, food security, and the holistic development of learners, including their health, cognitive development, and academic performance.",
    "The fair provided a community-based platform for promoting agricultural awareness and nutritious food choices while celebrating the agricultural roots and local participation of the school community."
  ],
  image: "/assets/stories/primo-villegas-first-agro-fair-2025.jpg",
  category: "Food Security & Sustainable Agriculture",
  partner: "Primo Villegas Elementary School"
},

{
  slug: "subang-president-the-aun-transforming-asean-universities-2025",
  type: "Project Story",
  title: "Subang President Joins Training on Transforming ASEAN Universities",
  date: "September 17, 2025",
  dateValue: "2025-09-17",
  excerpt:
    "Subang Philippines President Peter John C. Enorio joined the THE-AUN Webinar Series 2025 session on data, rankings, and strategic growth in ASEAN universities.",
  body: [
    "Subang Philippines President Peter John C. Enorio joined the THE-AUN Webinar Series 2025 on September 17, 2025, participating in a session focused on the transformation and strategic development of ASEAN universities.",
    "The session, titled 'Transforming ASEAN Universities - Introduction to Data, Rankings, and Strategic Growth,' featured Julie Wilkens McMahon, Vice President for APAC of Times Higher Education.",
    "The webinar explored World University Rankings, Impact Rankings, practices from universities participating in global rankings, and the methodology for the 2026 rankings.",
    "Enorio's participation provided an opportunity to engage with discussions on higher education development, institutional data, global academic benchmarking, and strategic growth.",
    "The engagement forms part of Subang's continuing interest in knowledge exchange and youth participation in academic and institutional development discussions."
  ],
  image:
    "/assets/stories/subang-president-the-aun-transforming-asean-universities-2025.jpg",
  category: "Education & Capacity Building",
  partner: "Times Higher Education and ASEAN University Network"
},

{
  slug: "subang-regional-volunteerism-exhibit-2025",
  type: "Project Story",
  title: "Subang Featured as Official Exhibitor at the 2nd Regional Volunteerism Exhibit 2025",
  date: "September 30, 2025",
  dateValue: "2025-09-30",
  excerpt:
    "Subang Philippines participated as an official exhibitor at the 2nd Regional Volunteerism Exhibit 2025 in Cebu City, showcasing youth-led volunteer initiatives and community work.",
  body: [
    "Subang Philippines participated as one of the featured exhibitors at the 2nd Regional Volunteerism Exhibit 2025 held on September 30, 2025, at the Atrium of Robinsons Galleria Cebu.",
    "Hosted by the Department of Economy, Planning, and Development Region VII under the theme 'Atong Garbo, SugBolunterismo!', the exhibit brought together volunteer organizations and community groups to highlight volunteerism across Central Visayas.",
    "Representing Subang were Peter John C. Enorio, Shaina Faith D. Visorro, Volunteer Interns Dan Mishael D. Abines and Miles Wilven Ayuban, and Subang Adviser Dr. Pet Roey L. Pascual.",
    "Subang presented its volunteer initiatives, environmental projects, and youth-driven programs during the exhibit, providing an opportunity to share experiences and connect with organizations working in volunteerism and community development.",
    "The event also featured organizational exhibits, cultural performances, and discussions focused on strengthening partnerships for development. Subang's participation highlighted the role of volunteer organizations and young people in contributing to community-based development."
  ],
  image: "/assets/stories/subang-regional-volunteerism-exhibit-2025.jpg",
  category: "Volunteerism",
  partner: "DEPDev Region VII"
},

{
  slug: "subang-world-food-forum-fireside-reflections-2025",
  type: "Project Story",
  title: "Subang Joins World Food Forum Fireside Reflections with Past Flagship Participants",
  date: "October 7, 2025",
  dateValue: "2025-10-07",
  excerpt:
    "Subang Philippines participated in a World Food Forum Philippines Chapter session preparing participants for the 2025 WFF Flagship Event in Rome.",
  body: [
    "Subang Philippines joined the Fireside Reflections with Past Flagship Participants hosted by the World Food Forum Philippines Chapter on October 7, 2025, as part of preparations for the 2025 WFF Flagship Event in Rome, Italy.",
    "The organization was represented by Subang Executive President Peter John C. Enorio, Agriculture and Food Systems Volunteer Dennis B. Bendulo, and Volunteer Intern Dan Mishael D. Abines.",
    "The session provided participants with an opportunity to hear reflections and experiences from previous World Food Forum delegates and to learn more about the international food systems platform.",
    "The engagement complemented Subang's continuing work in sustainable agriculture, food security, and youth participation, while providing its representatives with an opportunity to connect with broader discussions on sustainable food systems."
  ],
  image:
    "/assets/stories/subang-world-food-forum-fireside-reflections-2025.jpg",
  category: "Food Security & Sustainable Agriculture",
  partner: "World Food Forum Philippines Chapter"
},

{
  slug: "subang-echo-season-two-relaunch-2026",
  type: "Press Release",
  title: "Subang Relaunches 'Subang ECHO: Shaping Tomorrow Today' for Season Two",
  date: "January 24, 2026",
  dateValue: "2026-01-24",
  excerpt:
    "Subang - CTU Chapter relaunched Subang ECHO: Shaping Tomorrow Today for its second season, opening a new series of conversations on youth participation and community development.",
  body: [
    "Subang - CTU Chapter relaunched its talk show series, 'Subang ECHO: Shaping Tomorrow Today,' with the premiere of its second season on January 24, 2026.",
    "The opening episode focused on the 10 Centers of Youth Participation and was broadcast through DYNE Radyo Kahimsog 97.5 at Cebu Technological University - Barili Campus and through Facebook Live.",
    "The second season builds on Subang ECHO's role as a platform for conversations on community engagement and social development, with greater emphasis on youth empowerment, nation-building, sustainability, volunteerism, innovation, and meaningful participation.",
    "The premiere episode was hosted by newly welcomed Subang - CTU volunteer interns Beryl Gem A. Figueroa and Janice D. Remobatac. Iana Babe D. Bueno, also a newly welcomed volunteer intern, served as the resource speaker and shared her experiences and advocacies during the program.",
    "The relaunch marked the beginning of an expanded series intended to provide regular conversations on issues relevant to young people and communities. Subsequent episodes were scheduled for Saturdays through the continuing partnership with DYNE Radyo Kahimsog 97.5."
  ],
  image: "/assets/press/subang-echo-season-two-relaunch-2026.jpg",
  category: "Youth Leadership & Participation",
  partner: "DYNE Radyo Kahimsog 97.5"
},

{
  slug: "first-bamboo-propagation-activity-2026",
  type: "Project Story",
  title: "Subang - CTU Conducts First Bamboo Propagation Activity of 2026",
  date: "January 25, 2026",
  dateValue: "2026-01-25",
  excerpt:
    "Subang - CTU Chapter opened its 2026 environmental activities with another bamboo propagation session at CTU-Barili Campus.",
  body: [
    "Subang - CTU Chapter conducted its first bamboo propagation activity of 2026 on January 25, continuing the chapter's environmental sustainability and ecological restoration efforts at Cebu Technological University - Barili Campus.",
    "The activity was spearheaded by Subang Philippines President Peter John C. Enorio and co-facilitated by Subang - CTU Volunteer Miles Wilven Ayuban.",
    "Subang - CTU officers Ron Janbert P. Ofquila, Ciara Mari M. Brigoli, and Andrewkyle E. Oroc supported the activity, with CTU-Barili BSAB-1 student Yogi Christ P. Agan also participating.",
    "The activity provided volunteers and students with practical experience in bamboo propagation while continuing the chapter's broader environmental work at the campus."
  ],
  image: "/assets/stories/first-bamboo-propagation-activity-2026.jpg",
  category: "Environmental Sustainability",
  partner: "CTU-Barili"
},

{
  slug: "subang-echo-episode-two-ambisyon-natin-2040-2026",
  type: "Press Release",
  title: "Subang ECHO Episode Two Explores Ambisyon Natin 2040",
  date: "January 31, 2026",
  dateValue: "2026-01-31",
  excerpt:
    "Subang ECHO Episode Two continued the second season with a discussion on Ambisyon Natin 2040 featuring guest Jannah T. Sobiono.",
  body: [
    "Subang ECHO: Shaping Tomorrow Today continued its second season with Episode Two on January 31, 2026, featuring a discussion on Ambisyon Natin 2040 with guest Jannah T. Sobiono.",
    "The episode was broadcast through DYNE Radyo Kahimsog 97.5 and Facebook Live as part of the continuing Subang ECHO series.",
    "The episode contributed to the program's broader objective of creating accessible conversations on youth participation, national development, and inclusive community development.",
    "Through its continuing broadcasts, Subang ECHO provides a platform where young people and community participants can engage with development issues and connect national aspirations with local realities."
  ],
  image: "/assets/press/subang-echo-episode-two-ambisyon-natin-2040-2026.jpg",
  category: "Youth Leadership & Participation",
  partner: "DYNE Radyo Kahimsog 97.5"
},

{
  slug: "fsg-subang-black-bamboo-propagation-2026",
  type: "Project Story",
  title: "FSG Officers Conduct Black Bamboo Propagation Activity at CTU-Barili",
  date: "January 31, 2026",
  dateValue: "2026-01-31",
  excerpt:
    "FSG-CTU officers and Subang - CTU volunteers worked together on black bamboo propagation at CTU-Barili as part of their continuing environmental initiatives.",
  body: [
    "The Federation of Student Governments - Cebu Technological University, Inc. and Subang - CTU Chapter conducted a Black Bamboo propagation activity at Cebu Technological University - Barili Campus on January 31, 2026.",
    "The activity was spearheaded by Peter John C. Enorio, President of Subang Philippines, and Shaina Faith D. Visorro, President of the Subang - CTU Chapter, with coordination from Dennis B. Bendulo, Miles Wilven Ayuban, and Rod Santiago Lebumfacil Jr.",
    "The session began with an orientation and demonstration on black bamboo propagation, followed by a hands-on planting activity. Participants gained practical experience in propagation while learning about the potential role of bamboo in environmental restoration and sustainability.",
    "FSG-CTU officers and Subang - CTU volunteers participated throughout the activity, strengthening collaboration between student leaders and volunteer groups.",
    "The initiative contributed to the continuing environmental work of Subang - CTU while providing an action-based learning opportunity for student leaders."
  ],
  image: "/assets/stories/fsg-subang-black-bamboo-propagation-2026.jpg",
  category: "Environmental Sustainability",
  partner: "FSG-CTU, Inc."
},

{
  slug: "fsg-subang-adopt-a-hectare-maintenance-transplanting-2026",
  type: "Project Story",
  title: "FSG Officers and Subang - CTU Continue Adopt-a-Hectare Site Maintenance and Tree Transplanting",
  date: "January 31, 2026",
  dateValue: "2026-01-31",
  excerpt:
    "FSG-CTU officers and Subang - CTU volunteers continued the Adopt-a-Hectare project through site maintenance and tree transplanting at CTU-Barili.",
  body: [
    "The Federation of Student Governments - Cebu Technological University, Inc. and Subang - CTU Chapter conducted an Adopt-a-Hectare Project site maintenance and tree transplanting activity at Cebu Technological University - Barili Campus on January 31, 2026.",
    "The activity was led by Subang Volunteer Miles Wilven Ayuban, with support from Peter John C. Enorio, Shaina Faith D. Visorro, Dennis B. Bendulo, and Volunteer Intern Rod Santiago Lebumfacil Jr.",
    "Participants began with an orientation on the objectives of the Adopt-a-Hectare Project before carrying out hands-on site maintenance. Areas planted with kamagong were cleaned and maintained, while participants also transplanted pajo mango as part of the continuing development of the site.",
    "The activity provided participants with practical experience in tree maintenance and transplanting while reinforcing the importance of continued care for established environmental projects.",
    "The joint activity strengthened collaboration among student leaders from different CTU campuses and contributed to the continuing environmental stewardship work of the Adopt-a-Hectare Project."
  ],
  image:
    "/assets/stories/fsg-subang-adopt-a-hectare-maintenance-transplanting-2026.jpg",
  category: "Environmental Sustainability",
  partner: "FSG-CTU, Inc."
},

{
  slug: "fsg-subang-breadfruit-marcotting-2026",
  type: "Project Story",
  title: "FSG Officers Lead Breadfruit Propagation Through Marcotting at CTU-Barili",
  date: "January 31, 2026",
  dateValue: "2026-01-31",
  excerpt:
    "FSG-CTU officers and Subang - CTU volunteers conducted breadfruit propagation through marcotting, combining practical agricultural learning with sustainable food production.",
  body: [
    "The Federation of Student Governments - Cebu Technological University, Inc. and Subang - CTU Chapter conducted a breadfruit propagation activity through marcotting at Cebu Technological University - Barili Campus on January 31, 2026.",
    "The activity was led by Dennis B. Bendulo, Subang Human Resources Officer, with support from Peter John C. Enorio, Shaina Faith D. Visorro, Miles Wilven Ayuban, and Volunteer Intern Rod Santiago Lebumfacil Jr.",
    "Participants were introduced to marcotting as a vegetative propagation technique that can produce new plants from a parent tree while retaining desirable characteristics. The hands-on activity allowed participants to apply the technique directly to breadfruit propagation.",
    "The activity connected agricultural knowledge with practical food production and environmental stewardship while providing student leaders with an opportunity to learn a propagation method that can support future planting and production.",
    "The joint initiative also strengthened collaboration between FSG-CTU and Subang - CTU in promoting sustainable agriculture and action-based learning."
  ],
  image: "/assets/stories/fsg-subang-breadfruit-marcotting-2026.jpg",
  category: "Food Security & Sustainable Agriculture",
  partner: "FSG-CTU, Inc."
},

{
  slug: "fsg-subang-river-cleanup-ctu-barili-2026",
  type: "Project Story",
  title: "FSG Officers and Subang - CTU Volunteers Join River Cleanup at CTU-Barili",
  date: "January 31, 2026",
  dateValue: "2026-01-31",
  excerpt:
    "FSG-CTU officers and Subang - CTU volunteers worked together in a river cleanup activity at CTU-Barili, promoting environmental responsibility and youth participation.",
  body: [
    "The Federation of Student Governments - Cebu Technological University, Inc. and Subang - CTU Chapter conducted a River Clean-up Drive at Cebu Technological University - Barili Campus on January 31, 2026.",
    "The activity was led by Peter John C. Enorio, President of Subang Philippines, with support from Dennis B. Bendulo, Shaina Faith D. Visorro, Miles Wilven Ayuban, and Volunteer Intern Rod Santiago Lebumfacil Jr.",
    "FSG-CTU officers and Subang - CTU volunteers worked together along the river area, removing waste materials from the riverbanks and helping maintain the surrounding environment.",
    "Beyond the cleanup itself, the activity served as a practical learning experience on waste management, collective responsibility, and environmental stewardship.",
    "The joint initiative demonstrated how student organizations and volunteer groups can collaborate on practical environmental action within the campus community."
  ],
  image: "/assets/stories/fsg-subang-river-cleanup-ctu-barili-2026.jpg",
  category: "Waste Management & Circularity",
  partner: "FSG-CTU, Inc."
},

{
  slug: "subang-echo-episode-three-sdgs-2026",
  type: "Press Release",
  title: "Subang ECHO Episode Three Focuses on the Sustainable Development Goals",
  date: "February 7, 2026",
  dateValue: "2026-02-07",
  excerpt:
    "Subang ECHO continued its second season with Episode Three, featuring a discussion on the United Nations Sustainable Development Goals with Karis Philomine R. Palomar.",
  body: [
    "Subang ECHO: Shaping Tomorrow Today continued its second season with Episode Three on February 7, 2026, featuring a discussion on the United Nations Sustainable Development Goals.",
    "The episode featured Karis Philomine R. Palomar as guest, providing an opportunity to discuss the Sustainable Development Goals and their relevance to youth participation and community action.",
    "The episode formed part of Subang ECHO's continuing series of conversations on development, sustainability, volunteerism, and youth engagement.",
    "Through the program, Subang continues to provide a platform for young people and communities to exchange perspectives and connect broader development goals with local action."
  ],
  image: "/assets/press/subang-echo-episode-three-sdgs-2026.jpg",
  category: "Youth Leadership & Participation",
  partner: "DYNE Radyo Kahimsog 97.5"
},

{
  slug: "subang-ctu-bamboo-propagation-march-14-2026",
  type: "Project Story",
  title: "Subang - CTU Conducts Another Bamboo Propagation Activity at CTU-Barili",
  date: "March 14, 2026",
  dateValue: "2026-03-14",
  excerpt:
    "Subang - CTU volunteers and interns continued bamboo propagation at CTU-Barili as part of the chapter's ongoing environmental sustainability work.",
  body: [
    "Subang - CTU Chapter conducted another bamboo propagation activity at Cebu Technological University - Barili Campus on March 14, 2026, continuing its environmental sustainability and ecological restoration efforts.",
    "The activity was spearheaded by Subang Philippines President Peter John C. Enorio, together with Subang - CTU Chapter Volunteer Miles Wilven Ayuban and Volunteer Interns Yogi Christ P. Agan, Jannah T. Sobiono, Karis Philomine R. Palomar, and Janice D. Remobatac.",
    "The activity provided volunteers and interns with hands-on experience in bamboo propagation and continued the chapter's efforts to engage students in practical environmental action.",
    "Bamboo propagation forms part of the broader environmental work of Subang Philippines and its campus chapters, including initiatives related to ecosystem restoration, climate resilience, and youth participation.",
    "Through continued field activities, Subang - CTU provides young volunteers with opportunities to contribute directly to environmental initiatives while developing practical skills in sustainability."
  ],
  image:
    "/assets/stories/subang-ctu-bamboo-propagation-march-14-2026.jpg",
  category: "Environmental Sustainability",
  partner: "CTU-Barili"
},
  {
  slug: "subang-ctu-welcomes-second-batch-volunteer-interns-2025",
  type: "Volunteer Story",
  title: "Subang - CTU Welcomes Second Batch of Volunteer Interns",
  date: "February 10, 2025",
  dateValue: "2025-02-10",
  excerpt:
    "Subang - CTU Chapter welcomed its second batch of volunteer interns through an orientation and oath-taking activity at CTU-Barili.",
  body: [
    "Subang - Cebu Technological University Chapter welcomed its second batch of volunteer interns on February 10, 2025, marking another step in the chapter's continuing effort to provide young people with meaningful opportunities for volunteer service and community development.",
    "The orientation and oath-taking activity was led by Dennis B. Bendulo, Director for Human Resources, with support from the chapter's vice presidents and other volunteers. Shaina Faith D. Visorro formally welcomed the new interns, while Sean B. Tellidua delivered the Statement of Purpose.",
    "The new volunteers were introduced to five working areas within the chapter: Education Affairs, Community Affairs, Environmental Affairs, Agriculture and Food Systems, and Science and Technology. These areas provide interns with opportunities to contribute their skills while gaining practical experience in community-based initiatives.",
    "Founder and National Executive President Peter John C. Enorio also addressed the new volunteers, emphasizing the value of service, participation, and responsibility in contributing to Subang's work.",
    "The activity concluded with the oath-taking ceremony, formally welcoming the second batch of volunteer interns into the Subang - CTU Chapter and its continuing work with communities and partner institutions."
  ],
  image:
    "/assets/stories/subang-ctu-welcomes-second-batch-volunteer-interns-2025.jpg",
  category: "Volunteerism",
  partner: "CTU-Barili"
},

{
  slug: "paglaum-farm-harvest-february-12-2025",
  type: "Project Story",
  title: "CTU and Subang - CTU Continue Paglaum Farm Harvests, Bringing Fresh Produce to the Community",
  date: "February 12, 2025",
  dateValue: "2025-02-12",
  excerpt:
    "Another Paglaum Farm harvest at CTU-Barili brought fresh tomatoes, okra, and chilis to students, staff, and members of the local community.",
  body: [
    "Paglaum Farm at Cebu Technological University - Barili Campus continued its regular harvests on February 12, 2025, as CTU and Subang - CTU volunteers gathered fresh produce for distribution to members of the campus and surrounding community.",
    "The harvest included tomatoes, okra, and chilis cultivated through the farm's continuing food production activities. The produce was distributed to CTU-Barili students, staff, and members of the local community.",
    "The activity was led by Sean B. Tellidua, Mary Danielle T. Descallar, and volunteer interns Mary Rose D. Razo and Maria Kristina M. Pacaldo.",
    "The continuing harvests form part of Paglaum Farm's broader effort to connect sustainable food production with student welfare, agricultural learning, and community support. The initiative contributes to the broader goal of advancing food security and supports Sustainable Development Goal 2, Zero Hunger."
  ],
  image: "/assets/stories/paglaum-farm-harvest-february-12-2025.jpg",
  category: "Food Security & Sustainable Agriculture",
  partner: "CTU-Barili"
},

{
  slug: "paglaum-farm-harvest-february-15-2025",
  type: "Project Story",
  title: "Subang - CTU Leads Another Successful Harvesting Session for Paglaum Farm Project",
  date: "February 15, 2025",
  dateValue: "2025-02-15",
  excerpt:
    "Subang - CTU volunteers led another Paglaum Farm harvesting session, bringing fresh produce from the farm to students and members of the community.",
  body: [
    "Subang - CTU volunteers continued the Paglaum Farm project with another harvesting session on February 15, 2025, contributing to the farm's ongoing production and distribution of fresh vegetables.",
    "The activity involved the harvesting and preparation of produce for distribution to members of the CTU-Barili community. The session was led by Peter John C. Enorio together with volunteer interns Pearl Marie F. Caballero, Benzi Asher C. Obcial, and Leanne Danielle T. Trasporte.",
    "The activity reflects Paglaum Farm's continuing approach of combining sustainable food production with student support and community participation. Regular harvesting also provides volunteers and interns with opportunities to take part in practical agricultural work.",
    "Through these continuing activities, Subang - CTU contributes to campus-based food security efforts while promoting sustainable agriculture and volunteer participation."
  ],
  image: "/assets/stories/paglaum-farm-harvest-february-15-2025.jpg",
  category: "Food Security & Sustainable Agriculture",
  partner: "CTU-Barili"
},

{
  slug: "bamboo-propagation-site-maintenance-february-15-2025",
  type: "Project Story",
  title: "Bamboo Propagation and Site Maintenance Strengthen Environmental Efforts at CTU-Barili",
  date: "February 15, 2025",
  dateValue: "2025-02-15",
  excerpt:
    "Subang - CTU volunteers and CWTS trainees continued bamboo propagation and Adopt-A-Hectare site maintenance at CTU-Barili.",
  body: [
    "Environmental activities at Cebu Technological University - Barili Campus continued on February 15, 2025, with a combined session focused on bamboo propagation and the maintenance of areas developed through the Adopt-A-Hectare initiative.",
    "CWTS trainees participated in the propagation of black bamboo, while volunteers and trainees also carried out maintenance activities within the Adopt-A-Hectare site, including work around established kamagong areas.",
    "The activities were led by Peter John C. Enorio, Shaina Faith D. Visorro, and Cedrick B. Parojinog, with support from CWTS staff Dave M. Baran and Jan Emmanuel Lausa. CTU-Barili SSG Senator Xyrah P. Cuizon also supported the activity.",
    "The combined work allowed participants to contribute both to the expansion of planting materials and to the continued care of previously established areas. Regular site maintenance remains an important part of ensuring that environmental projects are sustained beyond their initial planting activities."
  ],
  image:
    "/assets/stories/bamboo-propagation-site-maintenance-february-15-2025.jpg",
  category: "Environmental Sustainability",
  partner: "CTU-Barili"
},

{
  slug: "black-bamboo-riparian-maintenance-february-15-2025",
  type: "Project Story",
  title: "Subang Leads Black Bamboo Propagation and Riparian Project Maintenance at CTU-Barili",
  date: "February 15, 2025",
  dateValue: "2025-02-15",
  excerpt:
    "Subang - CTU volunteers and NSTP participants continued black bamboo propagation while conducting site assessment and maintenance within the campus riparian project.",
  body: [
    "Subang - CTU continued its environmental work at Cebu Technological University - Barili Campus on February 15, 2025, through a combined activity involving black bamboo propagation and maintenance of the campus riparian project.",
    "NSTP-CWTS trainees and staff participated in site activities that included assessing existing areas, carrying out maintenance work, and preparing additional black bamboo planting materials. The session provided participants with practical experience in supporting an ongoing environmental restoration effort.",
    "The activity also included visitation and maintenance within the riparian project area, allowing volunteers and participants to monitor previously established work while identifying areas requiring continued attention.",
    "By combining propagation with site maintenance, the activity supported both the expansion and long-term care of the campus environmental initiative."
  ],
  image:
    "/assets/stories/black-bamboo-riparian-maintenance-february-15-2025.jpg",
  category: "Environmental Sustainability",
  partner: "CTU-Barili"
},

{
  slug: "paglaum-farm-harvest-february-23-2025",
  type: "Project Story",
  title: "Subang - CTU Conducts Another Harvesting Session for Paglaum Farm Project",
  date: "February 23, 2025",
  dateValue: "2025-02-23",
  excerpt:
    "Subang - CTU volunteers and interns continued Paglaum Farm's regular harvesting and distribution activities at CTU-Barili.",
  body: [
    "Paglaum Farm continued its regular harvesting activities on February 23, 2025, with Subang - CTU volunteers and interns taking part in the collection and preparation of fresh produce.",
    "The session was led by Peter John C. Enorio, together with volunteers Ron Janbert P. Ofquila, Ciara Mari M. Brigoli, and Mary Danielle T. Descallar, and interns John Niño Pielago, Benzi Asher C. Obcial, and Iyz Phoebemae Del Socorro.",
    "The harvested produce was prepared for distribution as part of Paglaum Farm's continuing effort to make fresh agricultural products available to students and members of the local community.",
    "The activity reflects the project's continuing connection between sustainable food production, volunteer participation, and community support."
  ],
  image: "/assets/stories/paglaum-farm-harvest-february-23-2025.jpg",
  category: "Food Security & Sustainable Agriculture",
  partner: "CTU-Barili"
},

{
  slug: "subang-ctu-welcomes-third-batch-volunteer-interns-2025",
  type: "Volunteer Story",
  title: "Subang - CTU Welcomes 3rd Batch of Volunteer Interns",
  date: "March 10, 2025",
  dateValue: "2025-03-10",
  excerpt:
    "Subang - CTU Chapter welcomed its third batch of volunteer interns through an orientation and oath-taking activity at the chapter office in Barili.",
  body: [
    "Subang - Cebu Technological University Chapter welcomed its third batch of volunteer interns on March 10, 2025, through an orientation and oath-taking activity held at the Subang Office in Barili.",
    "The activity opened with Dennis B. Bendulo, followed by a Statement of Purpose from John Gielai O. Sedentario. Chapter officers, including Shaina Faith D. Visorro and Cedrick B. Parojinog, together with other vice presidents and Executive Vice President Joshua Ray P. Calago, provided the new interns with an overview of the organization's work and volunteer structure.",
    "Founder and National Executive President Peter John C. Enorio also delivered a message to the new volunteers, highlighting the importance of participation and service in community development.",
    "The orientation concluded with the formal oath-taking of the third batch of volunteer interns, marking their entry into the continuing volunteer work of Subang - CTU Chapter."
  ],
  image:
    "/assets/stories/subang-ctu-welcomes-third-batch-volunteer-interns-2025.jpg",
  category: "Volunteerism",
  partner: "CTU-Barili"
},

{
  slug: "lakbay-agham-women-science-technology-2025",
  type: "Project Story",
  title: "CTU-Barili Celebrates Women in Science and Technology with 'Lakbay Agham'",
  date: "March 21, 2025",
  dateValue: "2025-03-21",
  excerpt:
    "Subang - CTU Chapter and the CTU-Barili GAD Office marked National Women's Month 2025 through Lakbay Agham, a learning activity highlighting women's participation in science and technology.",
  body: [
    "Subang - CTU Chapter and the CTU-Barili Gender and Development Office marked National Women's Month 2025 through 'Lakbay Agham: Kababaihan sa Siyensa at Teknolohiya,' an activity held at the campus Smart Room.",
    "Shaina Faith D. Visorro opened the activity and shared the purpose of creating a space for learning and discussion on women's participation in science and technology. Peter John C. Enorio also discussed Republic Act No. 9262, or the Anti-Violence Against Women and Their Children Act.",
    "The activity featured a presentation by Shaina Faith D. Visorro on women in science and technology, followed by a contribution from Dr. Daisy L. Obiso through the #JuanaSays campaign. Mary Grace Flores, GAD Director, also took part in the activity.",
    "John Gielai O. Sedentario delivered the closing remarks, bringing the session to a close with a continued emphasis on awareness, participation, and opportunities for women in science and technology."
  ],
  image:
    "/assets/stories/lakbay-agham-women-science-technology-2025.jpg",
  category: "Social Inclusion & Equity",
  partner: "CTU-Barili GAD Office"
},

{
  slug: "academic-writing-workshop-series-launch-2025",
  type: "Project Story",
  title: "Subang - CTU Chapter and R&D Office Launch Academic Writing Workshop Series",
  date: "March 25, 2025",
  dateValue: "2025-03-25",
  excerpt:
    "Subang - CTU Chapter, the R&D Office, and the Institute of Agricultural and Biosystems Engineering launched a workshop series designed to strengthen students' academic writing and research skills.",
  body: [
    "Subang - Cebu Technological University Chapter, the CTU-Barili Research and Development Office, and the Institute of Agricultural and Biosystems Engineering launched an Academic Writing Workshop Series on March 25, 2025.",
    "Dr. Jeremy P. Mondejar opened the activity, while Shaina Faith D. Visorro shared a statement on the purpose of the workshop series and the importance of strengthening students' research and academic writing capabilities.",
    "Dr. Mondejar facilitated the workshop, covering key areas of academic research and writing including research objectives, literature review, methodology, citation practices, and the responsible use of AI tools. The session also provided participants with an opportunity to raise questions and discuss research-related concerns during the open forum.",
    "Peter John C. Enorio delivered the closing remarks, concluding the first session of the workshop series and setting the stage for succeeding learning activities."
  ],
  image:
    "/assets/stories/academic-writing-workshop-series-launch-2025.jpg",
  category: "Education & Capacity Building",
  partner: "CTU-Barili R&D Office"
},

{
  slug: "academic-writing-workshop-second-session-2025",
  type: "Project Story",
  title: "Subang - CTU Chapter, R&D Office, and College of Education Hold 2nd Academic Writing Workshop",
  date: "March 27, 2025",
  dateValue: "2025-03-27",
  excerpt:
    "The second session of the Academic Writing Workshop Series continued with practical discussions on research design, literature reviews, methodologies, and academic writing.",
  body: [
    "The Academic Writing Workshop Series continued on March 27, 2025, with its second session organized by Subang - CTU Chapter, the CTU-Barili Research and Development Office, and the College of Education.",
    "Dr. Margarito B. Callao opened the session, followed by a Statement of Purpose from Peter John C. Enorio. Audie L. Cherry, a PhD candidate at Clemson University, facilitated the main learning session.",
    "The discussion covered research objectives, literature reviews, methodologies, citation practices, and the use of AI tools in academic work. Participants were also introduced to conceptual and theoretical frameworks and given opportunities to work through research proposals and research questions.",
    "The session included an open forum addressing research procedures, question formulation, sampling, and research ethics. Students from the College of Education and TLE participated in the workshop.",
    "Ciara Mari M. Brigoli led the closing portion of the activity and the distribution of awards and recognition to participants."
  ],
  image:
    "/assets/stories/academic-writing-workshop-second-session-2025.jpg",
  category: "Education & Capacity Building",
  partner: "CTU-Barili R&D Office"
},

{
  slug: "academic-writing-workshop-third-session-2025",
  type: "Project Story",
  title: "Subang - CTU Chapter, R&D Office, and CAFBC Continue Academic Writing Workshop Series in Its 3rd Run",
  date: "April 11, 2025",
  dateValue: "2025-04-11",
  excerpt:
    "The third session of the Academic Writing Workshop Series brought together research discussions on academic writing, research design, quantitative methods, and data analysis.",
  body: [
    "The Academic Writing Workshop Series continued with its third session on April 11, 2025, bringing the activity to the new CAFBC Multimedia Room at CTU-Barili.",
    "Valerie U. Pascual opened the session, which continued the series' focus on strengthening research and academic writing skills among participants.",
    "Audie L. Cherry led the morning session, revisiting research objectives, literature reviews, methodology, citation practices, and the responsible use of AI tools. The discussion also covered conceptual and theoretical frameworks as important components of research development.",
    "The afternoon session focused on quantitative research, data gathering, statistical treatment, and analysis. It was facilitated by Julius C. Medellin, MSc., PFT, OIC Chair of BS Food Technology.",
    "Janica Jay P. Pahayahay delivered the closing portion of the activity, concluding the third run of the workshop series."
  ],
  image:
    "/assets/stories/academic-writing-workshop-third-session-2025.jpg",
  category: "Education & Capacity Building",
  partner: "CTU-Barili R&D Office"
},

{
  slug: "adopt-a-hectare-maintenance-april-26-2025",
  type: "Project Story",
  title: "CTU-Barili Strengthens Environmental Stewardship Through 'Adopt a Hectare' Project",
  date: "April 26, 2025",
  dateValue: "2025-04-26",
  excerpt:
    "CWTS trainees and Subang - CTU volunteers continued the Adopt a Hectare project through site maintenance and care for growing trees at CTU-Barili.",
  body: [
    "Environmental stewardship efforts at Cebu Technological University - Barili Campus continued on April 26, 2025, through another maintenance activity under the Adopt a Hectare project.",
    "CWTS trainees and volunteers worked together to maintain the project area and care for growing trees, including soursop, berries, Java apple, and jackfruit.",
    "The activity was led by Shaina Faith D. Visorro, John Gielai O. Sedentario, and Gissa Mae C. Castino, with support from CWTS staff Dave M. Baran, Jan Emmanuel Lausa, Eden F. Nemeño, and Feil Hurvey C. Avenido.",
    "Regular maintenance allows participants to continue caring for trees beyond their initial planting and supports the long-term development of the Adopt a Hectare project as a campus-based environmental initiative."
  ],
  image:
    "/assets/stories/adopt-a-hectare-maintenance-april-26-2025.jpg",
  category: "Environmental Sustainability",
  partner: "CTU-Barili"
},

{
  slug: "kamagong-propagation-tree-growing-june-14-2025",
  type: "Project Story",
  title: "Subang - CTU Leads Kamagong Propagation and Tree-Growing Activity at CTU-Barili",
  date: "June 14, 2025",
  dateValue: "2025-06-14",
  excerpt:
    "Subang - CTU volunteers continued campus environmental work through kamagong propagation and tree-growing activities at CTU-Barili.",
  body: [
    "Subang - Cebu Technological University Chapter continued its environmental activities at CTU-Barili on June 14, 2025, through a kamagong propagation and tree-growing activity.",
    "Kamagong, scientifically known as Diospyros blancoi, was among the trees propagated and planted as part of the continuing effort to develop and care for the campus landscape.",
    "The activity was led by Peter John C. Enorio, with support from Ron Janbert P. Ofquila, Ciara Mari M. Brigoli, and Miles Wilven Ayuban.",
    "The activity provided volunteers with hands-on experience in tree propagation and planting while contributing to the continuing environmental work of Subang - CTU at the campus."
  ],
  image:
    "/assets/stories/kamagong-propagation-tree-growing-june-14-2025.jpg",
  category: "Environmental Sustainability",
  partner: "CTU-Barili"
},

{
  slug: "ctu-barili-nafte-2025",
  type: "Project Story",
  title: "CTU-Barili Participates in 3rd National Agriculture and Fisheries Technology Exhibition",
  date: "June 19, 2025",
  dateValue: "2025-06-19",
  excerpt:
    "CTU-Barili student leaders and representatives participated in the 3rd National Agriculture and Fisheries Technology Exhibition in Mandaue City to explore emerging technologies in agriculture and fisheries.",
  body: [
    "Representatives from Cebu Technological University - Barili Campus participated in the 3rd National Agriculture and Fisheries Technology Exhibition held at the Mandaue City Sports and Cultural Complex on June 19, 2025.",
    "Among the participants were Peter John C. Enorio, Peter Gabriel Suico, and Miles Wilven Ayuban, a Subang volunteer intern, together with Dr. Pet Roey L. Pascual. The group also engaged with the UrbanGrow Plant Box team, co-headed by Dr. Jerome B. Aguilar.",
    "During the exhibition, the participants explored agricultural and fisheries technologies and interacted with officials from the Department of Agriculture Regional Field Office 7, including Dr. Angel C. Enriquez, Dr. Wilberto Castillo, and Dr. Fabio Enriquez.",
    "The participation provided an opportunity for CTU-Barili representatives to learn about technologies and innovations relevant to agriculture and fisheries while connecting with practitioners and institutions working in the sector."
  ],
  image: "/assets/stories/ctu-barili-nafte-2025.jpg",
  category: "Food Security & Sustainable Agriculture",
  partner: "Department of Agriculture Regional Field Office 7"
},

{
  slug: "dennis-bendulo-gawad-subang-volunteer-story-2025",
  type: "Volunteer Story",
  title: "It's Not About What You Give, But Why You Give",
  date: "July 13, 2025",
  dateValue: "2025-07-13",
  excerpt:
    "For Dennis B. Bendulo, volunteerism grew from a life shaped by perseverance, agriculture, community, and the decision to show up where he was needed.",
  body: [
    "Dennis B. Bendulo, a BS Agriculture student specializing in Agronomy, became the sole recipient of the Gawad Subang award, a recognition that reflects not only his work as a volunteer but also the experiences that shaped his commitment to service.",
    "His journey began long before he became involved in Subang. As a young student, Dennis found ways to support himself and his education, selling Frutos candies in elementary school and bibingka in high school. By Grade 9, he was already a working student. After senior high school, uncertainty about whether he could continue to college was eased when a cousin and teacher offered him an opportunity to study while working.",
    "His parents and grandmother remained important sources of inspiration as he pursued agriculture. College brought its own challenges, including periods when friends helped him with food and other needs. Along the way, mentors such as Dr. Clea Anne V. Corsiga, whom he admired for her work in Soil Science, and Dr. Danny E. Carabio helped nurture his potential.",
    "Dennis initially had little interest in joining a student organization. That changed when he was invited by Kuya Rodney Sundo, then Subang Environmental Affairs Vice President. He eventually joined because of the organization's culture of volunteerism and its emphasis on contributing to communities without expecting something in return.",
    "His experience in agriculture also shaped his perspective on service. He often returns to the idea that people should look at what is most needed and respond accordingly. For agriculture students, he encourages them to recognize the importance of their field and the role agriculturists play in sustaining food production.",
    "Dennis' story offers a simple reflection on volunteerism: service is not always measured by the amount of resources a person can give. Sometimes, what matters most is the willingness to show up, take responsibility, and contribute where one is called to serve."
  ],
  image:
    "/assets/stories/dennis-bendulo-gawad-subang-volunteer-story-2025.jpg",
  category: "Volunteerism",
  partner: "Subang - CTU Chapter"
},
    {
    slug: "bamboo-propagation-aquaculture-preparation-2024",
    type: "Project Story",
    title: "Building Sustainability: Bamboo Propagation and Aquaculture Preparation",
    date: "Dec 7, 2024",
    dateValue: "2024-12-07",
    excerpt:
      "Subang - Cebu Technological University Chapter continued its bamboo propagation work while preparing a site for a planned aquaculture initiative.",
    body: [
      "On December 7, 2024, Subang - Cebu Technological University Chapter conducted another bamboo propagation session in collaboration with CWTS and LTS trainees of Cebu Technological University - Barili Campus.",
      "The activity focused on the propagation of Black Bamboo (Gigantochloa atroviolacea) while also preparing a site for a planned aquaculture project. The combined activity reflected the chapter's approach to linking environmental restoration with sustainable and innovative agricultural initiatives.",
      "Through hands-on work in propagation and site preparation, volunteers and students contributed to the continuing development of sustainability initiatives at the CTU-Barili campus.",
    ],
    image: "/assets/stories/bamboo-propagation-aquaculture-preparation-2024.jpg",
    category: "Environmental Sustainability",
    partner: "Cebu Technological University - Barili Campus",
  },

  {
    slug: "azolla-harvest-livestock-feed-2024",
    type: "Project Story",
    title: "Harvesting Azolla for Sustainable Livestock Feed Development",
    date: "Dec 13, 2024",
    dateValue: "2024-12-13",
    excerpt:
      "Subang - Cebu Technological University harvested Azolla as part of its continuing exploration of sustainable livestock feed production.",
    body: [
      "On December 13, 2024, Subang - Cebu Technological University Chapter harvested Azolla pinnata as part of its ongoing work exploring sustainable livestock feed production.",
      "The activity was led by Azolla Project Leader and Human Resource Director Dennis B. Bendulo, with volunteer interns Benzi Asher C. Obcial, Leanne Danielle T. Trasporte, and Kennie Jun A. Enecio participating in the harvest.",
      "The activity forms part of Subang - CTU's broader efforts to explore practical agricultural applications of Azolla while providing volunteers with hands-on experience in sustainable food and agricultural systems.",
    ],
    image: "/assets/stories/azolla-harvest-livestock-feed-2024.jpg",
    category: "Food Security & Sustainable Agriculture",
    partner: "Cebu Technological University - Barili Campus",
  },

  {
    slug: "subang-echo-third-episode-2024",
    type: "Project Story",
    title: "Subang ECHO Episode 3 Explores Education, Technology, and Environmental Awareness",
    date: "Dec 14, 2024",
    dateValue: "2024-12-14",
    excerpt:
      "The third Subang ECHO episode brought educators and practitioners together to discuss educational innovation, technology, and environmental awareness.",
    body: [
      "The third episode of Subang ECHO: Shaping Tomorrow Today was held on December 14, 2024, bringing together educators and education practitioners for discussions on educational innovation, technology integration, and environmental awareness.",
      "The episode was hosted by Subang President Peter John C. Enorio and Shaina Faith D. Visorro of Subang - Cebu Technological University Chapter. Featured speakers were Jun Mar S. Sibala, Engr. Edwin Jo M. Jardin, Felmarie D. Libato, Marilyn V. Aristas, Jocelyn L. Osmil, and Marilou S. Costuna.",
      "The program aired on DYNE Radyo Kahimsug 97.5 from 8:30 AM to 12:00 noon, followed by a Facebook livestream at 6:00 PM. Volunteer interns Jarryll Jay D. Fat and Dhemae D. Libusana supported the program as part of the technical staff.",
      "Through Subang ECHO, Subang created a platform for practitioners and community members to exchange knowledge and discuss issues connected to education, technology, sustainability, and community development.",
    ],
    image: "/assets/stories/subang-echo-third-episode-2024.jpg",
    category: "Education & Capacity Building",
    partner: "DYNE Radyo Kahimsug 97.5",
  },

  {
    slug: "microbial-composting-training-moa-2024",
    type: "Project Story",
    title: "Advancing Community Composting Through Training and Partnership",
    date: "Dec 16, 2024",
    dateValue: "2024-12-16",
    excerpt:
      "CTU-Barili, Barangay Kalubihan, and Subang volunteers strengthened community composting through technical training and a formal partnership.",
    body: [
      "On December 16, 2024, Cebu Technological University - Barili Campus and the Barangay Council of Kalubihan conducted a Microbial Composting Training and Memorandum of Agreement signing at the CTU-Barili campus, with volunteers from Subang - Cebu Technological University Chapter participating in the activity.",
      "The initiative was spearheaded by the CTU-Barili Resource Generation Office under Dr. Danny E. Carabio and Subang - Cebu Technological University Chapter. CTU-Barili Campus Director Dr. Romeo C. Lepiten opened the program, while Subang President Peter John C. Enorio delivered the statement of purpose.",
      "Participants received technical sessions on the operation and maintenance of rotary composters and biomass shredders, followed by training on microbial composting and home-based composting techniques. The sessions included demonstrations at the Materials Recovery and Microbial Composting Facility.",
      "A Pledge of Commitment was administered by Punong Barangay Hon. Rebecca S. Barbac, followed by the ceremonial signing of the commitment. The program concluded with the signing of a MOA between CTU-Barili Campus and the Barangay Council of Kalubihan to advance microbial composting initiatives in the community.",
      "Participants also received seed compost as a starter agent for home-based microbial composting. The activity strengthened collaboration among the university, barangay, and Subang volunteers in promoting practical approaches to waste recovery and sustainable agriculture.",
    ],
    image: "/assets/stories/microbial-composting-training-moa-2024.jpg",
    category: "Waste Management & Circularity",
    partner:
      "Cebu Technological University - Barili Campus and Barangay Kalubihan",
  },

  {
    slug: "penning-the-future-campus-journalism-workshop-2024",
    type: "Project Story",
    title: "Penning the Future: A Campus Journalism Workshop",
    date: "Dec 18, 2024",
    dateValue: "2024-12-18",
    excerpt:
      "Subang - Cebu Technological University Chapter conducted a hands-on campus journalism workshop for budding student journalists from Cagay National High School.",
    body: [
      "On December 17, 2024, Subang - Cebu Technological University Chapter conducted Penning the Future: A Campus Journalism Workshop at the Multimedia Room of the New CAFBC Building at CTU-Barili Campus.",
      "The workshop, themed \"Empowering Tomorrow's Storytellers: Mastering the Basics of Campus Journalism,\" was designed to strengthen the journalism skills of budding campus journalists from Cagay National High School.",
      "The program included sessions on copyreading and headline writing by Krista Marie Frances C. Bicada, science and technology writing by Shaina Faith D. Visorro, news and column writing by Peter John C. Enorio, feature, sports, and editorial writing by Ruth C. Enorio, and editorial cartooning by Raf B. Jimenez.",
      "Participants were grouped according to their selected journalism categories and engaged in discussions, practical exercises, and mentoring. The afternoon hands-on activity allowed participants to produce articles, headlines, editorials, and editorial cartoons, followed by an open forum and personalized feedback.",
      "The workshop concluded with the distribution of certificates and closing remarks from Cagay National High School Principal Marilou S. Costuna, who emphasized honesty and integrity in journalism. The activity provided students with practical communication skills while strengthening the role of youth storytelling in education and community engagement.",
    ],
    image: "/assets/stories/penning-the-future-campus-journalism-workshop-2024.jpg",
    category: "Education & Capacity Building",
    partner: "Cagay National High School",
  },

  {
    slug: "subang-christmas-special-badian-2024",
    type: "Project Story",
    title: "Subang Christmas Special at Badian Central School",
    date: "Dec 20, 2024",
    dateValue: "2024-12-20",
    excerpt:
      "Subang volunteers joined Badian Central School's Christmas celebration through games, fellowship, and activities for children and families.",
    body: [
      "On December 20, 2024, Subang joined Badian Central School's PTA Christmas Party and Family Fun Day through Subang: A Christmas Special, a community activity centered on games, fellowship, and giving.",
      "The program was led by Cedrick B. Parojinog, Subang - Cebu Technological University Education Vice President. Shaina Faith D. Visorro delivered the statement of purpose, while Peter John C. Enorio and Dennis B. Bendulo hosted the main program with support from Subang volunteers.",
      "The volunteers facilitated interactive games and activities for the children, including a dance presentation, while students received gifts intended to make learning and the holiday celebration more enjoyable.",
      "The activity provided an opportunity for Subang volunteers to engage with children and families through community-based service, combining recreation, volunteerism, and support for children's learning and well-being.",
    ],
    image: "/assets/stories/subang-christmas-special-badian-2024.jpg",
    category: "Youth Leadership & Participation",
    partner: "Badian Central School",
  },

  {
    slug: "pond-preparation-ctu-barili-2025",
    type: "Project Story",
    title: "Preparing the Ground: Pond Development at CTU-Barili",
    date: "Jan 4, 2025",
    dateValue: "2025-01-04",
    excerpt:
      "Subang - Cebu Technological University began preparing a pond site for a planned aquaculture initiative at CTU-Barili Campus.",
    body: [
      "On January 4, 2025, Subang - Cebu Technological University Chapter conducted a pond preparation activity at Cebu Technological University - Barili Campus in collaboration with CWTS and LTS trainees.",
      "The activity involved clearing operations and digging as part of preparations for the chapter's planned aquaculture initiative. The effort was led by Subang - CTU President Peter John C. Enorio, with support from CWTS and LTS staff Jan Emmanuel Lausa and Feil Hurvey Avenido.",
      "Subang - CTU volunteer interns Judinel B. Batusbatusan, Pearl Shanea D. Mahinay, and Dhemae D. Libusana facilitated the activity.",
      "The site preparation marked an early step in developing an agricultural and aquaculture initiative designed to complement the chapter's broader work in food systems and sustainability.",
    ],
    image: "/assets/stories/pond-preparation-ctu-barili-2025.jpg",
    category: "Food Security & Sustainable Agriculture",
    partner: "Cebu Technological University - Barili Campus",
  },

  {
    slug: "paglaum-farm-first-harvest-2025",
    type: "Project Story",
    title: "Paglaum Farm Harvests Its First Batch of Crops",
    date: "Jan 23, 2025",
    dateValue: "2025-01-23",
    excerpt:
      "Paglaum Farm marked its first harvest of tomatoes, okra, and chilis, connecting agricultural learning with food production and community support.",
    body: [
      "On January 23, 2025, Cebu Technological University - Barili Campus and Subang - Cebu Technological University Agriculture and Food Systems Department marked the first harvest of the Paglaum Farm Project.",
      "The harvest included tomatoes, okra, and chilis cultivated by first-year BS Agribusiness and BS Agriculture students under the guidance of Subang Adviser Dr. Pet Roey L. Pascual. The project provides students with hands-on agricultural experience while supporting food production within the university and surrounding community.",
      "Subang volunteer interns Kesiah C. Montesuso, Mary Rose D. Razo, and Leanne Danielle T. Trasporte joined Subang - CTU officers Peter John C. Enorio, Krista Marie Frances C. Bicada, Rodney Joseph B. Sundo, and Augustin P. Tapinit during the harvest.",
      "The produce was distributed among students, volunteers, and members of the local community in Barili. The first harvest demonstrated how campus-based food production can connect agricultural education with practical support for food accessibility.",
    ],
    image: "/assets/stories/paglaum-farm-first-harvest-2025.jpg",
    category: "Food Security & Sustainable Agriculture",
    partner: "Cebu Technological University - Barili Campus",
  },

  {
    slug: "permaculture-training-pagtambayayong-2025",
    type: "Project Story",
    title: "Learning Permaculture: Subang - CTU and Pagtambayayong Training",
    date: "Jan 27, 2025",
    dateValue: "2025-01-27",
    excerpt:
      "Subang - Cebu Technological University and Pagtambayayong conducted practical training on permaculture, water management, and soil conservation.",
    body: [
      "On January 27, 2025, Subang - Cebu Technological University Chapter and Pagtambayayong - A Foundation for Mutual Aid, Inc. conducted a Permaculture Training in Cagay, Barili, Cebu.",
      "The training covered permaculture layouting, theoretical principles, and site application, giving participants practical exposure to regenerative approaches to agriculture. One of the key components was the use of the swale method for water management and soil conservation.",
      "The training was led by Roberto L. Bajenting, formerly of the Department of Agrarian Reform - Province of Cebu, with assistance from Arturo Villanueva and his family.",
      "Participants from Subang included Peter John C. Enorio, Sean B. Tellidua, Shaina Faith D. Visorro, Dennis B. Bendulo, and volunteer interns Queenelene Faith N. Perpetua, James Adam P. Posas, and Karen L. Defuntorum. The activity was supervised by Subang Adviser Dr. Pet Roey L. Pascual.",
      "The collaboration provided volunteers and participants with practical knowledge on permaculture and agroforestry while strengthening shared efforts toward sustainable agriculture and food security.",
    ],
    image: "/assets/stories/permaculture-training-pagtambayayong-2025.jpg",
    category: "Food Security & Sustainable Agriculture",
    partner: "Pagtambayayong - A Foundation for Mutual Aid, Inc.",
  },

  {
    slug: "paglaum-farm-harvest-january-29-2025",
    type: "Project Story",
    title: "Paglaum Farm Harvests Another Batch of Fresh Produce",
    date: "Jan 29, 2025",
    dateValue: "2025-01-29",
    excerpt:
      "Another Paglaum Farm harvest supplied fresh tomatoes, okra, and chilis to selected CTU-Barili students while providing hands-on agricultural learning.",
    body: [
      "On January 29, 2025, Cebu Technological University and Subang - Cebu Technological University harvested another batch of fresh produce from the Paglaum Farm Project at CTU-Barili Campus.",
      "The harvest included tomatoes, okra, and chilis cultivated by first-year BS Agribusiness and BS Agriculture students under the guidance of Subang Adviser Dr. Pet Roey L. Pascual.",
      "The activity continued the project's dual role of providing students with hands-on agricultural learning while producing fresh food for the university community. Following the harvest, the produce was distributed to selected CTU-Barili students.",
      "The continuing harvests demonstrated the practical application of campus-based agriculture in supporting food accessibility, student learning, and sustainable food production.",
    ],
    image: "/assets/stories/paglaum-farm-harvest-january-29-2025.jpg",
    category: "Food Security & Sustainable Agriculture",
    partner: "Cebu Technological University - Barili Campus",
  },

  {
    slug: "paglaum-farm-harvest-february-1-2025",
    type: "Project Story",
    title: "Paglaum Farm Continues Its Harvests for Students and Communities",
    date: "Feb 1, 2025",
    dateValue: "2025-02-01",
    excerpt:
      "Paglaum Farm continued its cycle of cultivation, harvest, and distribution, providing fresh produce to students and community members in Barili.",
    body: [
      "On February 1, 2025, Cebu Technological University and Subang - Cebu Technological University conducted another harvest from the Paglaum Farm Project at CTU-Barili Campus.",
      "The harvest included tomatoes, okra, and chilis, which were distributed to students and local community members in Barili. The activity was facilitated by Subang Executive President Peter John C. Enorio, Resource Generation Director Ron Janbert P. Ofquila, and volunteers Ciara Mari M. Brigoli, Mary Danielle T. Descallar, and Iyz Phoebemae Del Socorro.",
      "Led jointly by CTU and Subang - CTU's Agriculture and Food Systems Department, Paglaum Farm continues to provide students with practical agricultural experience while producing fresh food for the university and surrounding community.",
      "The activity represents the continuing cycle of cultivation, harvest, and distribution that forms the foundation of the project's contribution to food security and student welfare.",
    ],
    image: "/assets/stories/paglaum-farm-harvest-february-1-2025.jpg",
    category: "Food Security & Sustainable Agriculture",
    partner: "Cebu Technological University - Barili Campus",
  },

  {
    slug: "black-bamboo-propagation-cwts-february-1-2025",
    type: "Project Story",
    title: "Propagating Black Bamboo with CWTS Trainees",
    date: "Feb 1, 2025",
    dateValue: "2025-02-01",
    excerpt:
      "More than 100 black bamboo plants were propagated with CWTS trainees, combining hands-on learning with continuing environmental work at CTU-Barili.",
    body: [
      "On February 1, 2025, Cebu Technological University and Subang - Cebu Technological University conducted another Black Bamboo (Phyllostachys nigra) propagation session in collaboration with CWTS trainees at CTU-Barili Campus.",
      "More than 100 black bamboo plants were propagated during the activity, providing CWTS trainees with hands-on experience in plant propagation and environmental stewardship.",
      "The session was led by Subang Executive President Peter John C. Enorio, with Subang - Province of Cebu Acting Provincial Director Krista Marie Frances C. Bicada, Subang - CTU Science and Technology Vice President Shaina Faith D. Visorro, CTU-Barili CWTS Student Staff Dave M. Baran, and Subang - CTU Volunteer Intern Dhemae D. Libusana participating in the activity.",
      "The propagation session formed part of the continuing environmental work of CTU-Barili and Subang - CTU, connecting volunteer participation, experiential learning, and campus-based ecological initiatives.",
    ],
    image: "/assets/stories/black-bamboo-propagation-cwts-february-1-2025.jpg",
    category: "Environmental Sustainability",
    partner: "Cebu Technological University - Barili Campus",
  },

  {
    slug: "paglaum-farm-harvest-february-3-2025",
    type: "Project Story",
    title: "Paglaum Farm Harvest Supports Students and Local Communities",
    date: "Feb 3, 2025",
    dateValue: "2025-02-03",
    excerpt:
      "Another Paglaum Farm harvest provided fresh tomatoes, okra, and chilis while giving students and volunteers continued experience in campus-based agriculture.",
    body: [
      "On February 3, 2025, Cebu Technological University and Subang - Cebu Technological University conducted another harvest from the Paglaum Farm Project at CTU-Barili Campus.",
      "Tomatoes, okra, and chilis were harvested and distributed to students and local community members in Barili. The activity was facilitated by Subang Executive President Peter John C. Enorio, Administration and Finance Director Andrewkyle E. Oroc, and volunteers Ciara Mari M. Brigoli, Mary Danielle T. Descallar, and Iyz Phoebemae Del Socorro.",
      "The project, led by CTU and Subang - CTU's Agriculture and Food Systems Department, continues to provide students with practical agricultural experience while producing fresh food for the university and surrounding community.",
      "The February 3 harvest formed part of the project's continuing cycle of cultivation and distribution, demonstrating how campus agriculture can support experiential learning and local food accessibility.",
    ],
    image: "/assets/stories/paglaum-farm-harvest-february-3-2025.jpg",
    category: "Food Security & Sustainable Agriculture",
    partner: "Cebu Technological University - Barili Campus",
  },

  {
    slug: "paglaum-farm-harvest-february-5-2025",
    type: "Project Story",
    title: "Paglaum Farm Continues Its Food Security Efforts",
    date: "Feb 5, 2025",
    dateValue: "2025-02-05",
    excerpt:
      "Paglaum Farm continued producing and distributing fresh vegetables while connecting agricultural education, volunteerism, and food support.",
    body: [
      "On February 5, 2025, Cebu Technological University and Subang - Cebu Technological University conducted another harvest from the Paglaum Farm Project at CTU-Barili Campus.",
      "The harvest yielded tomatoes, okra, and chilis, which were distributed to students and local community members. The activity was led by Subang Executive President Peter John C. Enorio, Resource Generation Director Ron Janbert P. Ofquila, Administration and Finance Director Andrewkyle E. Oroc, and volunteers Ciara Mari M. Brigoli and Mary Danielle T. Descallar.",
      "The Paglaum Farm Project provides students with practical agricultural experience while contributing fresh produce to the university and surrounding community. The continuing harvests demonstrate the project's ongoing integration of agricultural education, volunteerism, and food production.",
      "Through sustained collaboration between CTU and Subang - CTU, the project continues to develop a practical campus-based model for sustainable agriculture and community food support.",
    ],
    image: "/assets/stories/paglaum-farm-harvest-february-5-2025.jpg",
    category: "Food Security & Sustainable Agriculture",
    partner: "Cebu Technological University - Barili Campus",
  },

  {
    slug: "paglaum-farm-harvest-february-10-2025",
    type: "Project Story",
    title: "Paglaum Farm Harvests Continue to Support Students and Communities",
    date: "Feb 10, 2025",
    dateValue: "2025-02-10",
    excerpt:
      "Students and volunteers joined another Paglaum Farm harvest, continuing the project's role in agricultural learning, food production, and community engagement.",
    body: [
      "On February 10, 2025, Cebu Technological University and Subang - Cebu Technological University conducted another harvest from the Paglaum Farm Project at CTU-Barili Campus.",
      "Fresh tomatoes, okra, and chilis were gathered and distributed to CTU-Barili students and members of the local community. Subang - CTU volunteers Andrewkyle E. Oroc, Ron Janbert P. Ofquila, Ciara Mari M. Brigoli, and Mary Danielle T. Descallar facilitated the harvest, joined by Doctor of Veterinary Medicine students Johanna Beatriz T. Adlawan, Julia Mae M. Amparo, Diane P. Artiaga, Iyz Phoebemae C. Del Socorro, and Christine Karyl D. Momongan.",
      "The activity continued Paglaum Farm's role as both a learning space for students and a source of fresh produce for the university and surrounding community.",
      "The continuing participation of students and volunteers demonstrates the collaborative nature of the project and its connection to food security, agricultural learning, and community engagement.",
    ],
    image: "/assets/stories/paglaum-farm-harvest-february-10-2025.jpg",
    category: "Food Security & Sustainable Agriculture",
    partner: "Cebu Technological University - Barili Campus",
  },
  {
  slug: "subang-echo-second-episode-education-2024",
  type: "Project Story",
  title: "Subang ECHO Continues with Conversations on Educational Innovation",
  date: "December 6, 2024",
  dateValue: "2024-12-06",
  excerpt:
    "The second episode of Subang ECHO explored educational research and classroom innovation, bringing educators and researchers into a public conversation on improving learning.",
  body: [
    "On December 6, 2024, Subang ECHO: Shaping Tomorrow Today aired its second episode, continuing the talk show's focus on knowledge sharing, education, innovation, and sustainable development.",
    "The episode was hosted by Subang President Peter John C. Enorio and Subang - Cebu Technological University Human Resource Director Dennis B. Bendulo. It was broadcast live on DYNE Radyo Kahimsog 97.5 from 1:00 PM to 4:00 PM, followed by a livestream session beginning at 6:00 PM.",
    "Three educators and researchers served as resource speakers. Xela Efrena V. Sator, MAEd, Head Teacher I at Lunas Elementary School and an EDD-EMD student, presented research on internal stakeholders' perceptions of positive discipline implementation and collaborative evaluation mechanisms.",
    "Lyndon G. Frejoles, MAEd, Teacher III and an education supervisor, discussed the use of multisensory instructional materials to improve Grade 1 learner engagement. Joselito V. Dinela, MAEd, Teacher III and Master of Arts in Education graduate, discussed the relationship between teacher competence and pupil academic performance in the implementation of the MATATAG Curriculum.",
    "The episode created a platform for educators to share research and practical perspectives with a broader audience. By bringing academic and professional knowledge into a public discussion, Subang ECHO continued its aim of connecting learning, innovation, and community development.",
    "The episode was supported by the DYNE Radyo Kahimsog team, Mr. Germie Carpentero, and Subang - CTU Associate Director Laurence Glenn B. Parojinog."
  ],
  image: "/assets/stories/subang-echo-second-episode-2024.jpg",
  category: "Education & Capacity Building",
  partner: "DYNE Radyo Kahimsog 97.5",
},
  {
  slug: "substance-abuse-awareness-vaw-campaign-ctu-barili-2024",
  type: "Project Story",
  title: "CTU-Barili and Subang Promote Substance Abuse Awareness During the 2024 VAW Campaign",
  date: "December 3, 2024",
  dateValue: "2024-12-03",
  excerpt:
    "Cebu Technological University - Barili Campus and Subang brought students and community members together for a substance abuse awareness forum held in line with the 2024 18-Day Campaign to End Violence Against Women.",
  body: [
    "On December 3, 2024, Cebu Technological University - Barili Campus, through its Gender and Development Office and Subang, conducted \"Breaking the Habit: Understanding the Dangers of Substance Abuse in Our Community\" at the New CAFBC Building.",
    "Held in line with the 2024 18-Day Campaign to End Violence Against Women, the activity brought together more than 60 participants, including students from different academic programs and habal-habal drivers from Barangays Cagay and Kalubihan.",
    "The program featured discussions on substance abuse and community-based approaches to recovery. Psychiatric nurse Ryan J. Hernan discussed the effects of substance abuse, while Ronnie G. Delos Santos, CEO of Safe Haven Recovery Village, discussed community approaches to recovery. Roberto \"Berta\" A. Plando Jr. also shared a personal account of recovery and transformation.",
    "The activity concluded with a gift-giving component, during which participants received rice and spaghetti packs. Subang President Peter John C. Enorio delivered the closing remarks and emphasized the role of community collaboration in addressing substance abuse and violence.",
    "The activity brought together education, community dialogue, and direct engagement around a social concern affecting communities. It also reflected the shared efforts of the university and Subang to support safer and more inclusive community spaces."
  ],
  image: "/assets/stories/substance-abuse-awareness-vaw-campaign-2024.jpg",
  category: "Social Inclusion & Equity",
  partner: "Cebu Technological University - Barili Campus Gender and Development Office",
},
  {
  slug: "bamboo-propagation-subang-ctu-november-30-2024",
  type: "Project Story",
  title: "Continuing the Work: Bamboo Propagation at CTU-Barili",
  date: "November 30, 2024",
  dateValue: "2024-11-30",
  excerpt:
    "Subang - Cebu Technological University Chapter continued its Bamboo Propagation Project through another hands-on propagation activity led by volunteers and volunteer interns.",
  body: [
    "On November 30, 2024, Subang - Cebu Technological University Chapter continued its Bamboo Propagation Project at the CTU-Barili Campus.",
    "Under the leadership of Subang - CTU Environmental Affairs Vice-President Rodney Joseph B. Sundo, volunteers and volunteer interns propagated black bamboo (Phyllostachys nigra) as part of the chapter's continuing environmental activities.",
    "The activity contributed to the ongoing production and care of bamboo planting materials, building on earlier propagation, maintenance, and transplantation activities conducted throughout the campus.",
    "The continued work demonstrates the cumulative nature of volunteer-led environmental initiatives. Each propagation session adds to the planting materials available for future establishment while giving volunteers practical experience in environmental stewardship."
  ],
  image: "/assets/stories/bamboo-propagation-subang-ctu-november-30-2024.jpg",
  category: "Environmental Sustainability",
  partner: "Cebu Technological University - Barili Campus",
},
  {
  slug: "subang-echo-pilot-episode-pbels-2024",
  type: "Project Story",
  title: "Subang ECHO Launches with a Conversation on Food Security",
  date: "November 29, 2024",
  dateValue: "2024-11-29",
  excerpt:
    "Subang - Cebu Technological University Chapter launched Subang ECHO: Shaping Tomorrow Today with a pilot episode exploring Plant Box with Extended Lighting System as a potential approach to urban food production.",
  body: [
    "On November 29, 2024, Subang - Cebu Technological University Chapter launched Subang ECHO: Shaping Tomorrow Today, a talk show series designed to bring conversations on sustainability, volunteerism, innovation, and community development to a wider audience.",
    "The pilot episode, titled \"Plant Box with Extended Lighting System (PBELS),\" aired live on DYNE Radyo Kahimsog 97.5 from the CTU-Barili Campus. The episode explored the potential of PBELS as a practical approach to growing food in spaces where conventional agricultural production may be limited.",
    "The episode was hosted by Subang President Peter John C. Enorio and Subang - CTU Human Resource Director Dennis B. Bendulo. Dr. Pet Roey L. Pascual, a crop scientist and Subang adviser, served as the resource speaker and discussed the agricultural applications and potential of the system.",
    "The discussion centered on how compact growing systems and appropriate lighting technologies could provide additional options for food production, particularly in urban or space-constrained settings. The episode connected the topic with broader conversations on food security, sustainable agriculture, and community self-reliance.",
    "Subang - CTU Communications Associate Director Laurence Glenn B. Parojinog and Mr. Germie Carpentero of DYNE Radyo Kahimsog supported the broadcast, while the station's management and staff provided the platform for the program.",
    "Subang ECHO established a new communication platform for sharing technical knowledge and community-oriented ideas. Through conversations with practitioners and resource persons, the series sought to make development issues more accessible while encouraging audiences to connect knowledge with practical action."
  ],
  image: "/assets/stories/subang-echo-pilot-pbels-2024.jpg",
  category: "Food Security & Sustainable Agriculture",
  partner: "DYNE Radyo Kahimsog 97.5",
},
  {
  slug: "black-bamboo-orientation-beed-students-2024",
  type: "Volunteer Story",
  title: "Learning Through Propagation: Black Bamboo Orientation for BEEd Students",
  date: "November 29, 2024",
  dateValue: "2024-11-29",
  excerpt:
    "Subang - Cebu Technological University Chapter introduced Bachelor of Elementary Education students to black bamboo propagation through an orientation, demonstration, and hands-on activity.",
  body: [
    "On November 29, 2024, Subang - Cebu Technological University Chapter conducted an orientation, demonstration, and propagation activity focused on black bamboo (Phyllostachys nigra) at the CTU-Barili Campus.",
    "Subang President Peter John C. Enorio and Human Resource Director Dennis B. Bendulo facilitated the session, which was attended by Bachelor of Elementary Education students Genevieve Mae Dumagpe and Jonit Dingal.",
    "The activity introduced participants to the practical process of bamboo propagation and provided an opportunity to learn through direct participation. By combining discussion with demonstration and hands-on work, the session connected environmental concepts with skills that participants could apply in future community or educational settings.",
    "The activity formed part of Subang - CTU's continuing effort to integrate environmental stewardship with volunteer learning and skills development."
  ],
  image: "/assets/stories/black-bamboo-orientation-beed-students-2024.jpg",
  category: "Education & Capacity Building",
  partner: "Cebu Technological University - Barili Campus",
},
  {
  slug: "black-bamboo-propagation-100-2024",
  type: "Project Story",
  title: "Propagating 100 Black Bamboos for a Greener Future",
  date: "November 29, 2024",
  dateValue: "2024-11-29",
  excerpt:
    "Subang - Cebu Technological University Chapter propagated 100 black bamboo planting materials as part of its continuing Bamboo Propagation Project.",
  body: [
    "On November 29, 2024, Subang - Cebu Technological University Chapter propagated 100 black bamboo (Phyllostachys nigra) planting materials at the CTU-Barili Campus as part of its continuing Bamboo Propagation Project.",
    "The activity was led by Subang President Peter John C. Enorio, Human Resource Director Dennis B. Bendulo, and Presidential Staff Shaina Faith D. Visorro.",
    "The propagation activity contributed to the chapter's growing collection of bamboo planting materials and supported its broader environmental work involving bamboo establishment, site maintenance, and ecological education.",
    "The activity also reinforced Subang - CTU's emphasis on practical volunteer participation, where environmental action is carried out through repeated, hands-on work rather than one-time activities."
  ],
  image: "/assets/stories/black-bamboo-propagation-100-2024.jpg",
  category: "Environmental Sustainability",
  partner: "Cebu Technological University - Barili Campus",
},
  {
  slug: "black-bamboo-propagation-site-maintenance-2024",
  type: "Project Story",
  title: "Preparing for the Next 1,000: Black Bamboo Propagation and Site Maintenance",
  date: "November 23, 2024",
  dateValue: "2024-11-23",
  excerpt:
    "Subang - Cebu Technological University Chapter prepared 1,000 polybags for additional black bamboo propagation while continuing tree maintenance and developing a recovery chamber at the Adopt-A-Hectare site.",
  body: [
    "On November 23, 2024, Subang - Cebu Technological University Chapter continued its Bamboo Propagation Project by preparing 1,000 polybags for the propagation of an additional 1,000 black bamboo plants at the CTU-Barili Campus.",
    "The activity involved CWTS and LTS trainees with the support of their respective staff. Preparing planting containers at this scale established the materials needed for the next phase of bamboo propagation and demonstrated the importance of preparation in sustaining a growing environmental initiative.",
    "The day's activities also included maintenance work at the Adopt-A-Hectare Project. Trainees watered established trees as part of their continuing care, while another team worked on a recovery chamber for propagated bamboo. The chamber provides a designated space for nurturing planting materials before transplantation.",
    "Together, these activities reflected a broader approach to environmental restoration that extends beyond planting itself. Propagation, maintenance, recovery, and eventual transplantation are treated as interconnected stages of sustained environmental action."
  ],
  image: "/assets/stories/black-bamboo-propagation-site-maintenance-2024.jpg",
  category: "Environmental Sustainability",
  partner: "Cebu Technological University - Barili Campus",
},
  {
  slug: "da-bswm-composting-equipment-turnover-ctu-barili-2024",
  type: "Press Release",
  title: "DA-BSWM Turns Over Composters and Biomass Shredders to CTU-Barili and Barangay Kalubihan",
  date: "November 20, 2024",
  dateValue: "2024-11-20",
  excerpt:
    "The Department of Agriculture - Bureau of Soils and Water Management turned over rotary composters and biomass shredders to Cebu Technological University - Barili Campus and Barangay Kalubihan to support sustainable waste management and compost production.",
  body: [
    "On November 20, 2024, the Department of Agriculture - Bureau of Soils and Water Management (DA-BSWM) facilitated the inspection, turnover, and signing of a Memorandum of Agreement for two rotary composters and two biomass shredders in Barili, Cebu.",
    "The equipment turnover formed part of DA-BSWM's efforts to promote sustainable agriculture through improved waste management and microbial compost production. The equipment was intended to support the recovery and processing of organic materials for agricultural use.",
    "Mc Reith C. Rodriquez, Project Assistant under the Compost Production Implementation Team of the DA-BSWM Central Office, conducted the inspection of the equipment. The formal turnover was facilitated by DA-BSWM Central Visayas in collaboration with the Local Government Unit of Barili.",
    "Cebu Technological University - Barili Campus received its equipment under the DA-BSWM High-Value Crops Development Program, while Barangay Kalubihan received its units under the National Rice Program. Dr. Danny E. Carabio, Director of Resource Generation at CTU-Barili Campus, formally received the university's equipment. Barangay Kalubihan was represented by Punong Barangay Hon. Rebecca S. Barbac.",
    "The Memorandum of Agreement was subsequently signed by Dr. Carabio and Hon. Barbac as representatives of CTU-Barili Campus and Barangay Kalubihan, respectively. Peter John C. Enorio, President of Subang, signed as a witness, reflecting Subang's support for the Resource Generation Office and the university's sustainability-related initiatives.",
    "The equipment provides additional infrastructure for organic waste recovery, biomass processing, and microbial compost production. Its deployment creates opportunities for stronger connections between waste management, agricultural production, and circular resource use within the campus and surrounding community."
  ],
  image: "/assets/press/da-bswm-composting-equipment-turnover-2024.jpg",
  category: "Waste Management & Circularity",
  partner: "Department of Agriculture - Bureau of Soils and Water Management",
},
  {
  slug: "azolla-ponds-subang-ctu-2024",
  type: "Project Story",
  title: "Activating Azolla Ponds for Sustainable Agriculture and Learning",
  date: "November 16, 2024",
  dateValue: "2024-11-16",
  excerpt:
    "Subang - Cebu Technological University Chapter activated new Azolla ponds at the CTU-Barili Campus, creating additional space for agricultural learning, research, and sustainable production practices.",
  body: [
    "On November 16, 2024, Subang - Cebu Technological University Chapter activated new Azolla ponds at the CTU-Barili Campus to support the cultivation and study of Azolla pinnata, a fast-growing aquatic fern with applications in sustainable agriculture.",
    "The initiative was made possible through the reuse of ponds previously used by fourth-year Bachelor of Science in Agriculture major in Horticulture students. Their support allowed the existing facilities to be repurposed for continued agricultural learning and experimentation.",
    "Azolla is commonly studied for its association with nitrogen-fixing cyanobacteria and its potential applications as a biological fertilizer and supplemental feed resource. Its cultivation can therefore provide opportunities for exploring lower-cost and resource-efficient agricultural practices.",
    "Beyond cultivation, the newly activated ponds provide a potential platform for research, education, and practical agricultural training within the campus. The initiative reflects Subang - CTU's interest in connecting environmental stewardship, agricultural innovation, and accessible community-based solutions."
  ],
  image: "/assets/stories/azolla-ponds-subang-ctu-2024.jpg",
  category: "Food Security & Sustainable Agriculture",
  partner: "Cebu Technological University - Barili Campus",
},
  {
  slug: "bamboo-kamagong-transplanting-ctu-barili-2024",
  type: "Project Story",
  title: "Advancing Reforestation Through Bamboo and Kamagong Transplanting",
  date: "November 16, 2024",
  dateValue: "2024-11-16",
  excerpt:
    "Subang - Cebu Technological University Chapter engaged CWTS and LTS trainees in a hands-on bamboo and kamagong transplanting activity focused on reforestation and biodiversity conservation.",
  body: [
    "On November 16, 2024, Subang - Cebu Technological University Chapter conducted a bamboo and kamagong transplanting activity at the CTU-Barili Campus in collaboration with Civic Welfare Training Service (CWTS) and Literacy Training Service (LTS) trainees.",
    "The activity involved the transplantation of propagated bamboo and kamagong (Diospyros blancoi), a native Philippine tree species. By bringing students into the practical work of establishing and caring for planting materials, the activity connected environmental education with hands-on ecological stewardship.",
    "The afternoon activity was supported by Subang - CTU Environmental Affairs Deputy Director Augustin P. Tapinit, Associate Director Laurence Reinz S. Tolentino, Human Resource Director Dennis B. Bendulo, Senior Environmental Advocate Gissa Mae C. Castino, and interns James P. Posas, Shaina Faith D. Visorro, and Kesiah C. Montesuso, with assistance from CWTS staff members Jan Emmanuel Lausa and Dave Baran.",
    "The transplanting activity formed part of Subang - CTU's continuing environmental initiatives, which combine propagation, site maintenance, and volunteer participation to support longer-term restoration efforts."
  ],
  image: "/assets/stories/bamboo-kamagong-transplanting-ctu-barili-2024.jpg",
  category: "Environmental Sustainability",
  partner: "Cebu Technological University - Barili Campus",
},
  {
  slug: "black-bamboo-propagation-cwts-lts-2024",
  type: "Project Story",
  title: "Growing Black Bamboo Through Youth Participation",
  date: "November 16, 2024",
  dateValue: "2024-11-16",
  excerpt:
    "Subang - CTU Chapter led a black bamboo propagation activity with CWTS and LTS trainees, resulting in the planting of 100 black bamboo specimens at the CTU-Barili Campus.",
  body: [
    "On November 16, 2024, Subang - Cebu Technological University Chapter conducted a Black Bamboo Propagation activity at the CTU-Barili Campus in collaboration with Civic Welfare Training Service (CWTS) and Literacy Training Service (LTS) trainees.",
    "A total of 100 black bamboo specimens were planted during the activity, adding another component to the chapter's continuing environmental restoration and sustainable landscape efforts.",
    "The activity was co-facilitated by CWTS and LTS staff with assistance from Subang - CTU volunteers. Human Resource Director Dennis B. Bendulo, Senior Environmental Advocate Gissa Mae C. Castino, and interns Shaina Faith D. Visorro and Kesiah C. Montesuso supported the implementation, alongside CWTS staff members Jan Emmanuel Lausa and Dave Baran.",
    "By involving students and trainees in hands-on environmental activities, the initiative connected volunteerism, practical learning, and ecological stewardship. The activity also demonstrated how institutional partnerships can expand the reach of community-based environmental action."
  ],
  image: "/assets/stories/black-bamboo-propagation-cwts-lts-2024.jpg",
  category: "Environmental Sustainability",
  partner: "Cebu Technological University - Barili Campus",
},
  {
  slug: "batch-diospyros-blancoi-volunteer-interns-2024",
  type: "Volunteer Story",
  title: "Welcoming Batch Diospyros blancoi: Growing the Volunteer Network",
  date: "November 15, 2024",
  dateValue: "2024-11-15",
  excerpt:
    "Subang - CTU Chapter welcomed a new batch of volunteer interns through an orientation and oath-taking ceremony at Cebu Technological University - Barili Campus.",
  body: [
    "On November 15, 2024, Subang - Cebu Technological University Chapter held an orientation and oath-taking ceremony for its newest Volunteer Interns, Batch Diospyros blancoi, at the CTU-Barili Campus.",
    "The activity was led by Subang - CTU Executive Vice-President Krista Marie Frances C. Bicada and Human Resource Director Dennis B. Bendulo, with support from the chapter's Vice-Presidents and volunteers representing its advocacy departments.",
    "The orientation introduced the incoming interns to Subang's work and provided guidance on their roles as volunteers. National Executive President Peter John C. Enorio also addressed the new batch, emphasizing the contribution of volunteers to the organization's mission and vision.",
    "Batch Diospyros blancoi was set to participate in initiatives related to environmental conservation, education, and sustainable development. Their induction marked another step in building a volunteer network where young people can develop practical skills while contributing their time and effort to community initiatives."
  ],
  image: "/assets/stories/batch-diospyros-blancoi-volunteer-interns-2024.jpg",
  category: "Volunteerism",
  partner: "Cebu Technological University - Barili Campus",
},
  {
  slug: "roadside-cleanup-kalubihan-barili-2024",
  type: "Project Story",
  title: "Caring for Our Communities, One Cleanup at a Time",
  date: "November 13, 2024",
  dateValue: "2024-11-13",
  excerpt:
    "Subang - CTU volunteers and interns collected more than eight sacks of waste during a roadside cleanup in Barangay Kalubihan, Barili, Cebu.",
  body: [
    "On November 13, 2024, volunteers and interns of Subang - Cebu Technological University Chapter conducted a roadside cleanup in Barangay Kalubihan, Barili, Cebu.",
    "The activity collected more than eight sacks of waste, including glass bottles, plastic bottles, sachets, and other discarded plastic materials. The cleanup provided volunteers with a direct opportunity to address visible waste in a community space while promoting responsible waste disposal.",
    "The initiative was spearheaded by the Environmental Affairs Department under the leadership of Subang - CTU SEAD Vice-President Rodney Joseph B. Sundo.",
    "Beyond the cleanup itself, the activity reinforced a simple principle of community environmental action: maintaining clean and safe public spaces requires shared responsibility. Through volunteer-led activities, Subang continues to encourage practical participation in environmental stewardship."
  ],
  image: "/assets/stories/roadside-cleanup-kalubihan-2024.jpg",
  category: "Waste Management & Circularity",
  partner: "Subang - Cebu Technological University Chapter",
},
  {
  slug: "subang-ctu-the-aun-virtual-events-2024",
  type: "Project Story",
  title: "Connecting Youth Leadership with Global Higher Education",
  date: "November 13, 2024",
  dateValue: "2024-11-13",
  excerpt:
    "Subang - CTU Chapter participated in virtual events organized by Times Higher Education and the ASEAN University Network, exploring university rankings, internationalization, and data-driven institutional development.",
  body: [
    "Subang - Cebu Technological University Chapter President Peter John C. Enorio participated in two virtual events organized by Times Higher Education (THE) and the ASEAN University Network (AUN), held on October 17 and November 13, 2024.",
    "The sessions, titled \"Integrating THE Impact and World University Rankings for Global Excellence, Internationalization, and Reputation\" and \"THE Introduction to THE World University Rankings: Enhancing Performance and Data Submission,\" featured speakers from Times Higher Education, including Mei Mei Lim, Director of Consultancy, and Todd Hornal, Regional Director for APAC.",
    "The discussions explored how THE Impact Rankings and THE World University Rankings are used by higher education institutions to examine institutional performance, societal contributions, internationalization, and data-driven strategies.",
    "For Subang - CTU Chapter, the engagements provided additional perspective on how student and youth participation can intersect with institutional development and the Sustainable Development Goals. The chapter continues to explore ways that youth-led initiatives can contribute to broader university and community development efforts."
  ],
  image: "/assets/stories/the-aun-virtual-events-2024.jpg",
  category: "Youth Leadership & Participation",
  partner: "Times Higher Education and ASEAN University Network",
},
  {
  slug: "adopt-a-hectare-visitation-maintenance-2024",
  type: "Project Story",
  title: "Nurturing What Was Planted: Adopt-A-Hectare Maintenance",
  date: "November 9, 2024",
  dateValue: "2024-11-09",
  excerpt:
    "Subang - CTU volunteers and interns continued the Adopt-A-Hectare Project through a site visitation and maintenance activity focused on caring for growing trees and sustaining long-term environmental action.",
  body: [
    "On November 9, 2024, Subang - Cebu Technological University Chapter continued its Adopt-A-Hectare Project through a visitation and maintenance activity at the CTU-Barili Campus.",
    "The Adopt-A-Hectare Project is a long-term tree propagation and growing initiative that emphasizes continued care alongside the establishment of new plantings. During the activity, Subang - CTU Volunteer Interns conducted site maintenance under the supervision of the Environmental Affairs Department.",
    "The activity provided an opportunity for volunteers to revisit the growing site, monitor previously established plantings, and reinforce the importance of consistent environmental stewardship.",
    "Rather than treating tree planting as a one-time activity, the initiative reflects Subang's approach of sustaining environmental action through regular maintenance, volunteer participation, and long-term care."
  ],
  image: "/assets/stories/adopt-a-hectare-maintenance-2024-02.jpg",
  category: "Environmental Sustainability",
  partner: "Cebu Technological University - Barili Campus",
},
  {
  slug: "bamboo-propagation-orientation-ctu-barili-2024",
  type: "Project Story",
  title: "Strengthening Sustainability Through Bamboo Propagation",
  date: "November 9, 2024",
  dateValue: "2024-11-09",
  excerpt:
    "Subang - CTU Chapter introduced NSTP trainees to the environmental, economic, and practical applications of bamboo through an orientation and hands-on propagation demonstration.",
  body: [
    "On November 9, 2024, Subang - Cebu Technological University Chapter, in collaboration with NSTP trainees of Cebu Technological University - Barili Campus, conducted a Bamboo Propagation Orientation from 9:00 AM to 11:00 AM.",
    "The session opened with a discussion led by Subang - CTU President Peter John C. Enorio on the environmental, economic, and infrastructural importance of bamboo. The discussion also introduced participants to practical techniques for propagating bamboo and establishing planting materials.",
    "The orientation continued with a hands-on demonstration of bamboo propagation, followed by a tour of pre-propagated bamboo specimens. The activity allowed participants to connect the concepts discussed during the session with actual propagation materials and growing practices.",
    "With the support of CWTS and LTS staff, Subang officers, and volunteers, the activity provided NSTP trainees with practical knowledge that can contribute to environmental stewardship and sustainable resource use."
  ],
  image: "/assets/stories/bamboo-propagation-orientation-2024.jpg",
  category: "Environmental Sustainability",
  partner: "Cebu Technological University - Barili Campus",
},
  {
  slug: "black-bamboo-propagation-ctu-barili-2024",
  type: "Project Story",
  title: "Propagating Black Bamboo for a More Resilient Landscape",
  date: "October 19, 2024",
  dateValue: "2024-10-19",
  excerpt:
    "Subang volunteers and CTU-Barili partners propagated black bamboo planting materials as part of the chapter's continuing environmental restoration efforts.",
  body: [
    "On October 19, 2024, Subang - Cebu Technological University Chapter conducted a black bamboo propagation activity at the CTU-Barili Campus, contributing to the chapter's continuing work in environmental restoration and sustainable land management.",
    "The activity focused on harvesting and propagating black bamboo (Phyllostachys nigra), a species recognized for its distinctive dark culms and strength. Beyond its ornamental value, bamboo can contribute to soil stabilization and erosion control when appropriately integrated into landscapes and restoration efforts.",
    "The activity was facilitated by Subang President Peter John C. Enorio, SEAD Deputy Director Augustin P. Tapinit, SEAD Associate Director Dennis B. Bendulo, SCAD Vice-President Joshua Ray P. Calago, and SED Vice-President Cedrick B. Parojinog, with the participation of Volunteer Interns Kesiah C. Montesuso, Shaina Faith D. Visorro, and James Adam P. Posas.",
    "Together, the volunteers harvested and propagated bamboo planting materials, strengthening the chapter's practical approach to environmental stewardship and demonstrating how sustained volunteer action can contribute to long-term ecological goals."
  ],
  image: "/assets/stories/black-bamboo-propagation-ctu-barili-2024.jpg",
  category: "Environmental Sustainability",
  partner: "Cebu Technological University - Barili Campus",
},
  {
    slug: "kamera-at-kwento-larena-youth-filmmaking-workshop-2026",
    type: "Project Story",
    title: "Kamera at Kwento: A Basic Filmmaking Workshop for Larena Youth",
    date: "August 26, 2026",
    dateValue: "2026-08-26",
    excerpt:
      "Larena youth explored storytelling, cinematography, directing, audio, and editing through a hands-on filmmaking workshop led by Subang Philippines National Executive President Peter John C. Enorio.",
    category: "Youth Leadership & Participation",
    image: "/assets/stories/kamera-at-kwento-larena.jpg",
    partner: "Municipality of Larena",
    body: [
      "As part of the Municipality of Larena's Linggo ng Kabataan 2026 celebration, Subang Philippines National Executive President Peter John C. Enorio served as Training and Resource Speaker for “Kamera at Kwento: A Basic Filmmaking Workshop for Larena Youth” on August 26, 2026.",
      "The workshop brought together students from participating secondary schools in Larena for a hands-on learning session covering pre-production, production, and post-production.",
      "Participants explored practical skills in storytelling, screenplay development, cinematography, directing, audio production, editing, and visual storytelling.",
      "Anchored in the National Youth Commission's 2026 theme, “Different Contexts, Common Aspirations,” the workshop encouraged young people to recognize the power of their own experiences and perspectives while using film as a creative platform for expressing shared aspirations, youth concerns, and community stories.",
      "Following a Learn-Do-Refine methodology, participants transformed their ideas into short film scenes through collaborative writing, shooting, and editing exercises.",
      "The engagement highlights Subang Philippines' continuing commitment to youth empowerment through creativity, communication, skills development, and meaningful community participation."
    ]
  },

  {
    slug: "subang-philippines-agridam-training-2026",
    type: "Project Story",
    title: "Subang Philippines Strengthens Disaster Resilience Through AGRIDAM Training",
    date: "July 21–23, 2026",
    dateValue: "2026-07-21",
    excerpt:
      "Subang Philippines National Executive President Peter John C. Enorio participated in AGRIDAM 2026, strengthening his knowledge and skills in community-based disaster risk reduction and management.",
    category: "Climate & Disaster Resilience",
    image: "/assets/stories/agridam-training-2026.jpg",
    partner: "National Youth Commission and Office of Civil Defense",
    body: [
      "Subang Philippines continues to strengthen its work in youth leadership and community resilience through the participation of its National Executive President, Peter John C. Enorio, in the AGRIDAM: Agents for RISK and DAMage Management training held from July 21 to 23, 2026, in Dumaguete City, Negros Oriental.",
      "Organized by the National Youth Commission (NYC) and co-implemented by the Department of National Defense - Office of Civil Defense (DND-OCD), the three-day training brought together young leaders from across the Visayas under the theme “Empowering the Youth for Generational Resilience.”",
      "The training provided participants with knowledge and practical skills in Community-Based Disaster Risk Reduction and Management (CBDRRM), with emphasis on disaster preparedness, risk reduction, and strengthening resilience at the community level.",
      "For Subang Philippines, participation in AGRIDAM contributes to its continuing efforts to develop young leaders equipped to understand community risks and support preparedness and resilience initiatives in their respective communities.",
      "The experience also reinforces the organization's broader commitment to building safer and more resilient communities through youth participation, volunteerism, environmental action, and community-based solutions.",
      "Through initiatives such as AGRIDAM, Subang Philippines continues to encourage young people to take an active role in preparing communities for disasters and emerging challenges while contributing to a more informed, prepared, and resilient Philippines."
    ]
  },

  {
    slug: "subang-siquijor-negros-young-heroes-2026",
    type: "Press Release",
    title: "Subang - Province of Siquijor Chapter Honored at Negros Young Heroes 2026",
    date: "July 25, 2026",
    dateValue: "2026-07-25",
    excerpt:
      "Subang Philippines - Province of Siquijor Chapter was recognized under the Samahan Category during Negros Young Heroes 2026: Gawad Parangal sa Kabataan in Dumaguete City.",
    category: "Recognition",
    image: "/assets/press/negros-young-heroes-2026.jpg",
    partner: "Negros Young Heroes 2026",
    body: [
      "Subang Philippines - Province of Siquijor Chapter (SPSC) was recognized during Negros Young Heroes 2026: Gawad Parangal sa Kabataan, receiving distinction under the Samahan Category, which honors youth organizations demonstrating sustained excellence in leadership, volunteerism, and community development across Negros Island and Siquijor.",
      "The Samahan Category recognizes organizations that have maintained at least two years of meaningful service and whose initiatives have contributed to lasting impact in their communities. The recognition reflects Subang Philippines' continuing work in youth empowerment, education, environmental stewardship, agriculture and food systems, community engagement, leadership development, and volunteerism.",
      "Representing the organization during the awarding ceremony at the Sofia Soller Sinco Hall of Foundation University in Dumaguete City was the Subang Philippines - Siquijor delegation, headed by National Executive Vice President Dyn Michael M. Lozana and Siquijor Provincial Director Rachel Gulahab.",
      "Joining the delegation were Erll Vincent Villadares, Vice President for Subang Visayas; Andreev Mattheus Sumile, Vice President for Agriculture and Food Systems; Ylaiza Sucuano, SPSC Human Resource Director; Yhen Alexa Dahili, SPSC Director for Education; Jaynard Cruz, SPSC Director for Environmental Affairs; and Diana Gallendo, Senior Volunteer.",
      "Since its establishment, Subang Philippines has worked to develop servant leaders and support sustainable, community-driven initiatives that enable young people to participate meaningfully in addressing community challenges. The recognition highlights the collective contributions of the organization's volunteers, officers, partners, and communities.",
      "The Negros Young Heroes Awards draws inspiration from the legacy of León Kilat, whose courage, patriotism, and selfless service represent the spirit of youth leadership and service celebrated by the recognition.",
      "For Subang Philippines, the distinction serves as a milestone for the Siquijor Chapter and the volunteers who continue to contribute their time, skills, and effort to community development.",
      "The organization continues to carry its commitment to Live. Create. Inspire. while working toward resilient communities, empowered young leaders, and meaningful community action across the Philippines."
    ]
  },

  {
    slug: "philippine-resilience-awards-2025",
    type: "Press Release",
    title: "Subang Environmental Initiatives Recognized at Philippine Resilience Awards 2025",
    date: "November 24, 2025",
    dateValue: "2025-11-24",
    excerpt:
      "The Subang Environmental Initiatives were recognized through the Philippine Resilience Awards 2025.",
    category: "Recognition",
    image: "/assets/press/resilience-awards.jpg",
    body: [
      "The recognition highlighted environmental restoration and nature-based community resilience work associated with the Subang Environmental Initiatives.",
      "The work brings together activities such as bamboo and kamagong propagation, coastal cleanups, environmental education, and community participation.",
      "For Subang, recognition is most meaningful when it helps draw attention to the volunteers and communities who make practical action possible."
    ]
  },

  {
    slug: "subang-volunteer-stories",
    type: "Volunteer Story",
    title: "The People Who Choose to Show Up",
    date: "2026",
    dateValue: "2026-01-01",
    excerpt:
      "A growing collection of stories about the young people and volunteers who give their time, skills, creativity, and energy to community work.",
    category: "Volunteerism",
    image: "/assets/stories/volunteer-story.jpg",
    body: [
      "Volunteerism is the human foundation of Subang Philippines. The organization creates spaces where people can contribute what they know, what they can do, and what they are willing to learn.",
      "These stories will document the people behind projects, from youth leaders and student volunteers to community partners and local champions.",
      "The purpose is simple: to show that meaningful development can begin with people who choose to give their time."
    ]
  },

  {
    slug: "adopt-a-hectare-launch-2024",
    type: "Project Story",
    title: "Adopt-A-Hectare: Building a Greener CTU-Barili Campus",
    date: "September 14, 2024",
    dateValue: "2024-09-14",
    excerpt:
      "Subang Cebu Technological University launched the first Saturday session of its Adopt-A-Hectare Project, planting more than 100 fruit-bearing and native trees and propagating bamboo at CTU-Barili Campus.",
    category: "Environmental Sustainability",
    image: "/assets/stories/adopt-a-hectare-launch-2024.jpg",
    partner: "Cebu Technological University – Barili Campus",
    body: [
      "The first Saturday session of the Adopt-A-Hectare Project for Academic Year 2024–2025 marked another step in Subang Philippines' continuing work toward a greener and more sustainable community.",
      "Spearheaded by the Environmental Affairs Department of the Subang Cebu Technological University Chapter, the September 14 activity brought together volunteers and members of the CTU-Barili community for a day of tree planting and bamboo propagation.",
      "More than 100 fruit-bearing and native trees were planted within the CTU-Barili Campus, including soursop (Annona muricata), jackfruit (Artocarpus heterophyllus), marang (Artocarpus odoratissimus), and kamagong (Diospyros blancoi).",
      "The activity also featured bamboo propagation in celebration of Philippine Bamboo Month, connecting campus-based environmental action with the promotion of bamboo as an important and versatile natural resource.",
      "The initiative was carried out in collaboration with NSTP trainees, CWTS staff, and ROTC officers of CTU-Barili Campus. Their collective effort demonstrated how environmental stewardship can become a shared responsibility across students, volunteers, and academic communities.",
      "For Subang, the Adopt-A-Hectare Project was more than a tree-planting activity. It was an opportunity to cultivate long-term environmental responsibility by putting young people's time, energy, and collective action into restoring and caring for the spaces around them.",
      "The first Saturday was only the beginning. The project would continue through succeeding sessions of planting, propagation, maintenance, and volunteer engagement."
    ]
  },

  {
    slug: "adopt-a-hectare-maintenance-2024",
    type: "Project Story",
    title: "Nurturing What Was Planted",
    date: "September 21, 2024",
    dateValue: "2024-09-21",
    excerpt:
      "One week after the launch of Adopt-A-Hectare, Subang Cebu Technological University volunteers returned to CTU-Barili to propagate additional kamagong and bamboo while maintaining trees planted during the first session.",
    category: "Environmental Sustainability",
    image: "/assets/stories/adopt-a-hectare-maintenance-2024.jpg",
    partner: "Cebu Technological University – Barili Campus",
    body: [
      "One week after the launch of the Adopt-A-Hectare Project for Academic Year 2024–2025, Subang Cebu Technological University Chapter volunteers returned to the CTU-Barili Campus for another day of environmental action.",
      "Spearheaded by the chapter's Environmental Affairs Department, the September 21 session focused on both propagation and maintenance. NSTP trainees worked alongside Subang volunteers and CTU personnel to propagate additional kamagong (Diospyros blancoi) and bamboo, further expanding the project's growing collection of plants.",
      "The volunteers also revisited the fruit-bearing and native trees planted during the previous session. Maintaining newly planted trees is an essential part of environmental restoration, requiring continued attention beyond the initial planting activity.",
      "The session brought together ROTC officers, CWTS/LTS staff, and NSTP trainees, creating another opportunity for students to participate directly in environmental stewardship.",
      "Through the Adopt-A-Hectare Project, Subang sought to build a culture where environmental action does not end when a seedling is planted. Propagation, maintenance, monitoring, and continued volunteer participation are equally important in giving young trees a chance to grow and become part of a healthier campus environment.",
      "The second Saturday therefore became a continuation of the same commitment: not simply to plant, but to nurture what had been planted."
    ]
  },

  {
    slug: "on-to-the-next-youth-force-2024",
    type: "Project Story",
    title: "On to the Next: Youth Volunteers Across Visayas and Mindanao",
    date: "October 6, 2024",
    dateValue: "2024-10-06",
    excerpt:
      "Twenty-four young volunteers from across Visayas and Mindanao gathered virtually for a conversation on youth volunteerism and sustainable development during the Global Week to #Act4SDGs.",
    category: "Youth Leadership & Participation",
    image: "/assets/stories/on-to-the-next-youth-force-2024.jpg",
    partner: "2030 Youth Force in the Philippines",
    body: [
      "Twenty-four young volunteers from across the Visayas and Mindanao came together virtually on October 6, 2024, for a conversation on the role of young people in advancing sustainable development.",
      "Organized by the 2030 Youth Force in the Philippines in support of the Global Week to #Act4SDGs, the gathering was entitled On to the Next: A Showcase of the Youth's Force. The session brought together young people with experiences across different sectors, including intergovernmental organizations, science and technology, social enterprise, healthcare, and the private sector.",
      "The discussion highlighted the diverse ways young people can contribute to sustainable development. Rather than limiting youth participation to a single field or type of volunteer work, the gathering recognized the range of skills, perspectives, and experiences that young people can bring to development efforts.",
      "Subang Cebu Technological University was represented by four volunteers: President Peter John C. Enorio, Executive Vice-President Krista Marie Frances C. Bicada, Environmental Affairs Vice-President Rodney Joseph B. Sundo, and Volunteer Intern Shaina Faith D. Visorro.",
      "Their participation reflected Subang's early efforts to connect campus-based volunteer action with wider youth networks and development conversations beyond the organization itself.",
      "The gathering also reinforced an important principle that continues to shape Subang's work: meaningful change begins when young people move beyond discussing the challenges around them and begin contributing their skills, ideas, and time toward practical solutions.",
      "From local environmental initiatives to conversations on the Sustainable Development Goals, Subang's volunteers were already finding ways to connect community action with a wider movement of young people working for sustainable development."
    ]
  },

  {
    slug: "cagay-river-cleanup-2024",
    type: "Project Story",
    title: "Cleaning Cagay: A River Cleanup Led by Young Volunteers",
    date: "October 6, 2024",
    dateValue: "2024-10-06",
    excerpt:
      "Subang volunteers conducted a river cleanup in Cagay, Barili, Cebu, removing plastic waste and glass bottles as part of the organization's continuing environmental action.",
    category: "Environmental Sustainability",
    image: "/assets/stories/cagay-river-cleanup-2024.jpg",
    partner: "Subang Cebu Technological University Chapter",
    body: [
      "A group of Subang volunteers took their environmental commitment beyond the campus on October 5, 2024, conducting a river cleanup in Cagay, Barili, Cebu.",
      "Spearheaded by Subang Philippines Environmental Affairs Vice-President Rodney Joseph B. Sundo, the activity brought together volunteers from the Subang Cebu Technological University Chapter, including Subang Philippines President Peter John C. Enorio.",
      "The volunteers collected plastic waste and glass bottles along portions of the river, removing materials that could otherwise contribute to pollution and threaten surrounding ecosystems.",
      "Although simple in scale, the activity reflected a practical approach to environmental stewardship: identifying an immediate community concern and responding through collective volunteer action.",
      "The cleanup also connected Subang's local environmental work with the Sustainable Development Goals, particularly SDG 13 on Climate Action and SDG 14 on Life Below Water. While a river cleanup is a localized intervention, protecting waterways contributes to the broader effort to maintain healthy ecosystems and reduce the impacts of pollution on communities and the environment.",
      "For the volunteers, the activity was another opportunity to demonstrate that environmental action does not always require large-scale programs. Sometimes, meaningful work begins with people showing up, taking responsibility for a shared space, and doing what they can to leave it better than they found it.",
      "The Cagay river cleanup became part of the growing body of environmental volunteer work being undertaken by Subang Cebu Technological University in its early years."
    ]
  },

  {
    slug: "subang-first-volunteer-work-exposure-2024",
    type: "Project Story",
    title: "Learning by Doing: Subang's First Volunteer Work Exposure",
    date: "October 12, 2024",
    dateValue: "2024-10-12",
    excerpt:
      "Subang Cebu Technological University's volunteer interns took part in their first fieldwork experience, combining orientation, environmental work, project immersion, and reflection.",
    category: "Volunteerism",
    image: "/assets/stories/subang-first-volunteer-work-exposure-2024.jpg",
    partner: "Subang Cebu Technological University Chapter",
    body: [
      "On October 12, 2024, Subang Cebu Technological University volunteers took another step in developing a culture of hands-on volunteerism as its volunteer interns participated in their first fieldwork experience.",
      "The activity began with an orientation led by Subang President Peter John C. Enorio, who provided the volunteers with an overview of the organization, its work, and the role of volunteers in turning community initiatives into sustained action.",
      "Subang Environmental Affairs Vice-President Rodney Joseph B. Sundo then introduced the Adopt-A-Hectare Project, providing the interns with a closer look at the environmental initiative and the work being carried out at the project site.",
      "The interns participated in maintaining trees planted through the project and were introduced to the propagation of kamagong (Diospyros blancoi), a native Philippine tree species. They also helped propagate additional kamagong seedlings, gaining practical experience in an activity that connects biodiversity conservation with community volunteerism.",
      "The fieldwork continued with a tour of the Adopt-A-Hectare project area, allowing the interns to see the initiative beyond its documentation and understand the continuing work required to maintain a growing environmental project.",
      "The day concluded with a reflection session, giving the interns an opportunity to process their first hands-on volunteer experience and consider the responsibilities that come with participating in community-based work.",
      "For Subang, the activity represented an important part of volunteer development. Volunteerism is not only about completing tasks. It is also about learning through experience, understanding community needs, developing practical skills, and becoming more prepared to contribute meaningfully.",
      "The first fieldwork experience established a simple principle that would continue to shape Subang's approach to volunteer development: learning becomes more meaningful when it is put into action."
    ]
  }
];

/*
 * Automatically sorts stories from newest to oldest.
 * dateValue is used for sorting while date remains the
 * human-readable date displayed on the website.
 */
export const sortedStories = [...stories].sort(
  (a, b) =>
    new Date(b.dateValue || "1900-01-01").getTime() -
    new Date(a.dateValue || "1900-01-01").getTime()
);

export const programPillars = [
  {
    number: "01",
    title: "Environmental Sustainability",
    short: "Restoring ecosystems and advancing practical environmental action.",
    items: [
      "Bamboo propagation",
      "Kamagong propagation",
      "Black bamboo propagation",
      "Riparian restoration",
      "Mangrove restoration",
      "Coastal cleanups",
      "Biodiversity conservation",
      "Community environmental education"
    ]
  },
  {
    number: "02",
    title: "Food Security & Sustainable Agriculture",
    short: "Connecting community food production, sustainability, education, and welfare.",
    items: [
      "Sustainable food production",
      "Paglaum Farm",
      "Food support",
      "Agricultural education",
      "Composting",
      "Food-waste reduction",
      "Community-based production"
    ]
  },
  {
    number: "03",
    title: "Waste Management & Circularity",
    short: "Turning organic waste into a resource through practical community action.",
    items: [
      "Microbial composting",
      "Food-waste management",
      "Green-waste recovery",
      "Soil improvement",
      "Circular community practices"
    ]
  },
  {
    number: "04",
    title: "Coastal & Marine Action",
    short: "Protecting coastal ecosystems through volunteer action and education.",
    items: [
      "Coastal cleanups",
      "Mangrove planting",
      "Blue-carbon conservation",
      "Coastal environmental education"
    ]
  },
  {
    number: "05",
    title: "Youth Leadership & Participation",
    short: "Creating meaningful roles for young people in community development.",
    items: [
      "Project leadership",
      "Program development",
      "Community decision-making",
      "Volunteer mobilization",
      "Technical skills",
      "Leadership development"
    ]
  },
  {
    number: "06",
    title: "Education & Capacity Building",
    short: "Building knowledge, skills, confidence, and practical capability.",
    items: [
      "Leadership training",
      "Environmental education",
      "Community training",
      "Youth development",
      "Workshops",
      "Advocacy campaigns"
    ]
  },
  {
    number: "07",
    title: "Partnerships & Community Mobilization",
    short: "Connecting academe, government, communities, youth, civil society, and volunteers.",
    items: [
      "Academic partnerships",
      "Government collaboration",
      "Local government engagement",
      "Community partnerships",
      "Civil society collaboration"
    ]
  }
];

export type Officer = {
  name: string;
  role: string;
  image?: string;
  section:
    | "Executive Leadership"
    | "Advisers"
    | "National Vice Presidents"
    | "National Directors"
    | "Provincial Chapter Directors"
    | "University & College Chapter Executive Presidents";
  location?: string;
  vacant?: boolean;
};

export const officers: Officer[] = [
  {
    name: "Peter John C. Enorio",
    role: "Founder & National Executive President",
    image: "/assets/team/peter-john-enorio.jpg",
    section: "Executive Leadership"
  },
  {
    name: "Dyn Michael M. Lozana",
    role: "National Executive Vice President",
    image: "/assets/team/dyn-michael-lozana.jpg",
    section: "Executive Leadership"
  },

  {
    name: "National Executive Secretary",
    role: "Position Vacant",
    section: "Executive Leadership",
    vacant: true
  },

  {
    name: "Dr. Pet Roey L. Pascual",
    role: "National Adviser",
    image: "/assets/team/pet-roey-pascual.jpg",
    section: "Advisers"
  },
  {
    name: "Dr. Danny E. Carabio",
    role: "National Adviser",
    image: "/assets/team/danny-e-carabio.jpg",
    section: "Advisers"
  },

  {
    name: "Alrose Mae Malinao",
    role: "Vice President for Environmental Affairs",
    image: "/assets/team/alrose-mae-malinao.jpg",
    section: "National Vice Presidents"
  },
  {
    name: "John Blair More J. Omandam",
    role: "Vice President for Community Affairs",
    image: "/assets/team/john-blair-more-j-omandam.jpg",
    section: "National Vice Presidents"
  },
  {
    name: "Andreev Mattheus Sumile",
    role: "Vice President for Agriculture and Food Systems",
    image: "/assets/team/andreev-mattheus-sumile.jpg",
    section: "National Vice Presidents"
  },
  {
    name: "Shaina Faith D. Visorro",
    role: "Vice President for Science and Technology",
    image: "/assets/team/shaina-faith-visorro.jpg",
    section: "National Vice Presidents"
  },
  {
    name: "Vice President for Education",
    role: "Position Vacant",
    section: "National Vice Presidents",
    vacant: true
  },
  {
    name: "Angelo M. Asas",
    role: "Vice President for Luzon",
    image: "/assets/team/angelo-m-asas.jpg",
    section: "National Vice Presidents"
  },
  {
    name: "Erll Vincent Villadares",
    role: "Vice President for Visayas",
    image: "/assets/team/erll-vincent-villadares.jpg",
    section: "National Vice Presidents"
  },
  {
    name: "Vice President for Mindanao",
    role: "Position Vacant",
    section: "National Vice Presidents",
    vacant: true
  },

  {
    name: "Andrewkyle E. Oroc",
    role: "Director for Administration and Finance",
    image: "/assets/team/andrewkyle-e-oroc.jpg",
    section: "National Directors"
  },
  {
    name: "Ron Janbert P. Ofquila",
    role: "Director for Resource Generation",
    image: "/assets/team/ron-janbert-p-ofquila.jpg",
    section: "National Directors"
  },
  {
    name: "Rod Santiago Jr. Lebumfacil",
    role: "Director for Communications",
    image: "/assets/team/rod-santiago-jr-lebumfacil.jpg",
    section: "National Directors"
  },
  {
    name: "Dennis B. Bendulo",
    role: "Director for Human Resources",
    image: "/assets/team/dennis-b-bendulo.jpg",
    section: "National Directors"
  },

  {
    name: "Rachel Gulahab",
    role: "Provincial Chapter Director",
    location: "Subang - Province of Siquijor",
    image: "/assets/team/rachel-gulahab.jpg",
    section: "Provincial Chapter Directors"
  },
  {
    name: "Krista Marie Frances C. Bicada",
    role: "Provincial Chapter Director",
    location: "Subang - Province of Cebu",
    image: "/assets/team/krista-marie-frances-c-bicada.jpg",
    section: "Provincial Chapter Directors"
  },
  {
    name: "Jerecho Jose P. Sumalpong",
    role: "Provincial Chapter Director",
    location: "Subang - Province of Leyte",
    image: "/assets/team/jerecho-jose-p-sumalpong.jpg",
    section: "Provincial Chapter Directors"
  },
  {
    name: "Subang - Province of Bohol",
    role: "Position Vacant",
    section: "Provincial Chapter Directors",
    vacant: true
  },
  {
    name: "Subang - Province of Negros Oriental",
    role: "Position Vacant",
    section: "Provincial Chapter Directors",
    vacant: true
  },
  {
    name: "Subang - Province of Negros Occidental",
    role: "Position Vacant",
    section: "Provincial Chapter Directors",
    vacant: true
  },

  {
    name: "Shaina Faith D. Visorro",
    role: "University & College Chapter Executive President",
    location: "Subang - Cebu Technological University",
    image: "/assets/team/shaina-faith-visorro.jpg",
    section: "University & College Chapter Executive Presidents"
  },
  {
    name: "Raf B. Jimenez",
    role: "University & College Chapter Executive President",
    location: "Subang - University of San Carlos",
    image: "/assets/team/raf-b-jimenez.jpg",
    section: "University & College Chapter Executive Presidents"
  },
  {
    name: "Jerecho Jose P. Sumalpong",
    role: "University & College Chapter Executive President",
    location: "Subang - Visayas State University",
    image: "/assets/team/jerecho-jose-p-sumalpong.jpg",
    section: "University & College Chapter Executive Presidents"
  },
  {
    name: "Subang - Cebu Normal University",
    role: "Position Vacant",
    section: "University & College Chapter Executive Presidents",
    vacant: true
  },
  {
    name: "Subang - Siquijor State College",
    role: "Position Vacant",
    section: "University & College Chapter Executive Presidents",
    vacant: true
  },
  {
    name: "Subang - Negros Oriental State University",
    role: "Position Vacant",
    section: "University & College Chapter Executive Presidents",
    vacant: true
  },
  {
    name: "Subang - Silliman University",
    role: "Position Vacant",
    section: "University & College Chapter Executive Presidents",
    vacant: true
  }
];
