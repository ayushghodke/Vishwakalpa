import { useParams, Link } from 'react-router';
import type { MetaDescriptor } from 'react-router';
import { ArrowLeft, CheckCircle2, ArrowRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import FormPopup from '../components/FormPopup';
import NotFound from './NotFound';
import { getService, servicesByOrder } from '../data/services';
import { projectsByOrder, clientLabel } from '../data/projects';
import { blogIndex } from '../data/blogIndex';
import { WEB3FORMS_ACCESS_KEY } from '../constants/config';
import { company, getWhatsAppUrl } from '../data/company';
import { useWeb3Form } from '../hooks/useWeb3Form';
import { buildMeta } from '../utils/seo';
import { serviceSchema, faqSchema, breadcrumbSchema } from '../utils/schema';
import './ServiceDetail.css';

export function meta({ params }: { params: { slug?: string } }): MetaDescriptor[] {
    const service = params.slug ? getService(params.slug) : undefined;

    if (!service) {
        return buildMeta({
            title: 'Vishwakalpa | Service Not Found',
            description: 'This page could not be found.',
            path: `/services/${params.slug ?? ''}`,
            noindex: true,
        });
    }

    // Self-referencing canonical, built from this page's own slug. The old site
    // hardcoded the homepage canonical into index.html, which every service page
    // then inherited — telling Google all five were duplicates of the homepage.
    return buildMeta({
        title: service.seoTitle,
        description: service.seoDescription,
        path: `/services/${service.slug}`,
    });
}

const ServiceDetail = () => {
    const { slug } = useParams<{ slug: string }>();
    const service = slug ? getService(slug) : undefined;
    const { onSubmit, isSubmitting, submitResult, resetResult } = useWeb3Form();

    if (!service) {
        return <NotFound />;
    }

    const primaryProjectSlug = service.relatedProject;
    const relatedProjects = projectsByOrder
        .filter((p) => p.slug === primaryProjectSlug || p.relatedServices.includes(service.slug))
        .sort((a, b) => (a.slug === primaryProjectSlug ? -1 : b.slug === primaryProjectSlug ? 1 : 0));
    const relatedGuides = blogIndex
        .filter((b) => b.relatedServices.includes(service.slug))
        .slice(0, 6);
    const otherServices = servicesByOrder.filter((s) => s.slug !== service.slug);

    return (
        <div className="service-detail-page">
            <Navbar />

            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify([
                        serviceSchema(service),
                        faqSchema(service.faqs),
                        breadcrumbSchema([
                            { name: 'Home', path: '/' },
                            { name: service.shortTitle, path: `/services/${service.slug}` },
                        ]),
                    ]),
                }}
            />

            <section className="sd-hero">
                <div className="sd-hero-glow"></div>
                <div className="container sd-hero-container">
                    <Link to="/" className="sd-back-link">
                        <ArrowLeft size={18} /> BACK TO HOME
                    </Link>
                    <h1 className="sd-title">{service.title}</h1>
                    <p className="sd-subtitle">{service.heading}</p>
                </div>
            </section>

            <section className="sd-content-section section-lg">
                <div className="container">
                    <div className="sd-intro">
                        {service.intro.map((paragraph, i) => (
                            <p key={i}>{paragraph}</p>
                        ))}
                    </div>

                    {service.sections.map((section) => (
                        <div key={section.heading} className="sd-block">
                            <h2 className="sd-section-title">{section.heading}</h2>
                            {section.body.map((paragraph, i) => (
                                <p key={i}>{paragraph}</p>
                            ))}
                        </div>
                    ))}

                    {service.processSteps && service.processSteps.length > 0 && (
                        <div className="sd-process">
                            <h2 className="sd-section-title">
                                {service.processHeading ?? 'Steps We Follow'}
                            </h2>
                            <ol className="sd-process-list">
                                {service.processSteps.map((step, index) => (
                                    <li key={step.title} className="sd-process-card">
                                        <span className="sd-process-num" aria-hidden="true">
                                            {String(index + 1).padStart(2, '0')}
                                        </span>
                                        <div>
                                            <h3>{step.title}</h3>
                                            <p>{step.description}</p>
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        </div>
                    )}

                    {service.sampleLayout && (
                        <div className="sd-sample-layout">
                            <h2 className="sd-section-title">Sample Layout</h2>
                            <figure className="sd-sample-figure">
                                <img
                                    src={service.sampleLayout.src}
                                    alt={service.sampleLayout.alt}
                                    width={service.sampleLayout.width}
                                    height={service.sampleLayout.height}
                                    loading="lazy"
                                    decoding="async"
                                    className="sd-sample-img"
                                />
                                <figcaption className="sd-sample-caption">
                                    {service.sampleLayout.caption}
                                </figcaption>
                            </figure>
                        </div>
                    )}

                    <div className="sd-scope">
                        <h2 className="sd-section-title">What This Includes</h2>
                        <div className="sd-scope-grid">
                            {service.scope.map((item, index) => (
                                <div key={index} className="sd-scope-card">
                                    <CheckCircle2 className="sd-scope-icon text-accent" size={28} />
                                    <span className="sd-scope-text">{item}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {relatedProjects.length > 0 && (
                        <div className="sd-related">
                            <h2 className="sd-section-title">Where We Have Done This</h2>
                            <div className="sd-related-stack">
                                {relatedProjects.map((project) => (
                                    <Link
                                        key={project.slug}
                                        to={`/projects/${project.slug}`}
                                        className="sd-related-card"
                                    >
                                        <div>
                                            <p className="sd-related-label">Case study</p>
                                            <h3>{project.title}</h3>
                                            <p className="sd-related-meta">
                                                {clientLabel(project)} · {project.city},{' '}
                                                {project.region}
                                                {project.durationMonths
                                                    ? ` · ${project.durationMonths} months`
                                                    : ` · ${project.status}`}
                                            </p>
                                        </div>
                                        <ArrowRight size={22} aria-hidden="true" />
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}

                    {relatedGuides.length > 0 && (
                        <div className="sd-related sd-guides">
                            <div className="sd-section-head-row">
                                <h2 className="sd-section-title">Related Technical Guides</h2>
                                <Link to="/blogs" className="sd-view-all-link">
                                    All Technical Guides <ArrowRight size={16} aria-hidden="true" />
                                </Link>
                            </div>
                            <div className="sd-guides-grid">
                                {relatedGuides.map((guide) => (
                                    <Link
                                        key={guide.slug}
                                        to={`/blogs/${guide.slug}`}
                                        className="sd-guide-card"
                                    >
                                        <div>
                                            <p className="sd-related-label">{guide.category}</p>
                                            <h3>{guide.shortTitle}</h3>
                                            <p className="sd-related-meta">{guide.readTime}</p>
                                        </div>
                                        <ArrowRight size={20} aria-hidden="true" />
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="sd-faqs">
                        <h2 className="sd-section-title">Questions We Get Asked</h2>
                        {service.faqs.map((faq) => (
                            <details key={faq.question} className="sd-faq">
                                <summary>{faq.question}</summary>
                                <p>{faq.answer}</p>
                            </details>
                        ))}
                    </div>

                    {service.inlineContactCta && (
                        <div className="sd-inline-cta">
                            <div>
                                <h2>{service.inlineContactCta.heading}</h2>
                                <p>{service.inlineContactCta.description}</p>
                            </div>
                            <a href="#service-contact" className="btn btn-primary">
                                {service.inlineContactCta.buttonLabel}
                            </a>
                        </div>
                    )}

                    {otherServices.length > 0 && (
                        <div className="sd-related sd-disciplines">
                            <h2 className="sd-section-title">Explore Other Engineering Disciplines</h2>
                            <div className="sd-disciplines-grid">
                                {otherServices.map((other) => (
                                    <Link
                                        key={other.slug}
                                        to={`/services/${other.slug}`}
                                        className="sd-discipline-card"
                                    >
                                        <div>
                                            <h3>{other.shortTitle}</h3>
                                            <p className="sd-related-meta">{other.heading}</p>
                                        </div>
                                        <ArrowRight size={18} aria-hidden="true" />
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </section>

            <section id="service-contact" className="sd-contact-section">
                <div className="container">
                    <div className="sd-contact-grid">
                        <div className="sd-contact-text">
                            <h2>
                                Planning a <span className="text-accent">{service.shortTitle}</span>{' '}
                                project?
                            </h2>
                            <p>
                                Tell us the plot and what you intend to manufacture. Industrial
                                projects from {company.engagement.minProjectValue} upward.
                            </p>
                            <a
                                href={getWhatsAppUrl(`Hello! I would like to discuss a ${service.shortTitle} project with Vishwakalpa.`)}
                                className="btn btn-secondary"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                Or message us on WhatsApp
                            </a>
                        </div>
                        <div className="sd-contact-form-wrapper">
                            <form className="sd-form" onSubmit={onSubmit}>
                                <input type="hidden" name="access_key" value={WEB3FORMS_ACCESS_KEY} />
                                <input
                                    type="hidden"
                                    name="subject"
                                    value={`New Inquiry from Vishwakalpa Website - ${service.title}`}
                                />

                                <input type="text" name="name" placeholder="Your Name" required className="sd-input" />
                                <input type="email" name="email" placeholder="Your Email" required className="sd-input" />
                                <input type="tel" name="phone" placeholder="Phone Number" required className="sd-input" />
                                <textarea
                                    name="message"
                                    placeholder="Plot size, product and stage, if you know them."
                                    rows={4}
                                    required
                                    className="sd-input"
                                    style={{ resize: 'vertical' }}
                                ></textarea>

                                <button type="submit" className="sd-submit-btn" disabled={isSubmitting}>
                                    {isSubmitting ? 'Sending...' : 'Send Inquiry'}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </section>

            <FormPopup submitResult={submitResult} onClose={resetResult} />

            <Footer />
        </div>
    );
};

export default ServiceDetail;
