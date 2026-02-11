'use client'

import { useState, useEffect } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Loader2, Copy, Download, RefreshCw, Check, AlertCircle, Send } from 'lucide-react'

const AGENT_ID = '698c3aafcf60b2902a4d2f93'

// Sunset theme variables
const THEME_VARS = {
  '--background': '30 40% 98%',
  '--foreground': '20 40% 10%',
  '--card': '30 40% 96%',
  '--card-foreground': '20 40% 10%',
  '--popover': '30 40% 96%',
  '--popover-foreground': '20 40% 10%',
  '--primary': '24 95% 53%',
  '--primary-foreground': '30 40% 98%',
  '--secondary': '30 35% 92%',
  '--secondary-foreground': '20 40% 10%',
  '--muted': '30 30% 90%',
  '--muted-foreground': '20 25% 40%',
  '--accent': '12 80% 50%',
  '--accent-foreground': '30 40% 98%',
  '--destructive': '0 84% 60%',
  '--destructive-foreground': '30 40% 98%',
  '--border': '30 35% 88%',
  '--input': '30 30% 80%',
  '--ring': '24 95% 53%',
  '--radius': '0.875rem',
} as React.CSSProperties

interface LinkedInPostResponse {
  post_copy: string
  character_count: number
  ai_image_prompt: string
  stock_suggestions: Array<{
    title: string
    description: string
    style_keywords: string
  }>
  tone_applied: string
}

interface ModuleOutputs {
  artifact_files?: Array<{
    file_url: string
    file_name: string
    format_type: string
  }>
}

export default function Home() {
  // Form state
  const [product, setProduct] = useState('')
  const [benefits, setBenefits] = useState('')
  const [audience, setAudience] = useState('')
  const [cta, setCta] = useState('')
  const [tone, setTone] = useState('Professional')

  // Response state
  const [response, setResponse] = useState<LinkedInPostResponse | null>(null)
  const [moduleOutputs, setModuleOutputs] = useState<ModuleOutputs | null>(null)
  const [editablePost, setEditablePost] = useState('')

  // UI state
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [copiedPost, setCopiedPost] = useState(false)
  const [imageError, setImageError] = useState(false)

  // Sample data state
  const [useSampleData, setUseSampleData] = useState(false)

  // Update editable post when response changes
  useEffect(() => {
    if (response?.post_copy) {
      setEditablePost(response.post_copy)
    }
  }, [response?.post_copy])

  // Sample data toggle
  useEffect(() => {
    if (useSampleData) {
      setProduct('AI Marketing Platform')
      setBenefits('Automate social media posts\nGenerate content 10x faster\nIncrease engagement by 50%')
      setAudience('Marketers')
      setCta('Sign Up')
      setTone('Professional')

      // Load sample response
      setResponse({
        post_copy: "🚀 Ready to take your marketing to the next level?\n\nIntroducing our AI Marketing Platform - the ultimate solution for modern marketers who want to work smarter, not harder.\n\n✨ What you'll get:\n• Automate social media posts across all platforms\n• Generate content 10x faster than traditional methods\n• Increase engagement by 50% with AI-optimized copy\n\nStop spending hours on repetitive tasks. Let AI handle the heavy lifting while you focus on strategy and creativity.\n\n👉 Sign up now to experience AI-powered growth!\n\n#AIMarketing #DigitalMarketing #MarketingAutomation #ContentCreation #MarTech",
        character_count: 836,
        ai_image_prompt: "A sleek, modern dashboard interface showing AI-powered marketing automation tools, with vibrant charts displaying engagement growth, social media icons, and a professional color scheme of blues and whites, digital art style, clean and minimal design",
        stock_suggestions: [
          {
            title: "Marketing Dashboard Analytics",
            description: "Professional business person reviewing marketing analytics on multiple screens with growth charts",
            style_keywords: "corporate, technology, data visualization, professional"
          },
          {
            title: "Social Media Automation",
            description: "Stylized illustration of automated social media posting across multiple platforms",
            style_keywords: "modern, digital, colorful icons, technology"
          },
          {
            title: "AI Technology Concept",
            description: "Abstract representation of artificial intelligence with neural networks and digital connectivity",
            style_keywords: "futuristic, blue and purple, high-tech, innovation"
          }
        ],
        tone_applied: "Professional"
      })
    } else {
      setProduct('')
      setBenefits('')
      setAudience('')
      setCta('')
      setTone('Professional')
      setResponse(null)
      setModuleOutputs(null)
      setEditablePost('')
    }
  }, [useSampleData])

  const handleGenerate = async () => {
    if (!product.trim()) {
      setError('Please enter a product or service to promote')
      return
    }

    setLoading(true)
    setError('')
    setSuccess('')
    setImageError(false)

    const message = `Product: ${product}, Benefits: ${benefits}, Audience: ${audience || 'General Business'}, CTA: ${cta || 'Learn More'}, Tone: ${tone}`

    try {
      const result = await callAIAgent(message, AGENT_ID)

      if (result.success && result.response?.result) {
        setResponse(result.response.result as LinkedInPostResponse)

        // Access module_outputs at top level (not nested in response)
        if (result.module_outputs) {
          setModuleOutputs(result.module_outputs as ModuleOutputs)
        }

        setSuccess('LinkedIn post generated successfully!')
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError('Failed to generate post. Please try again.')
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleCopyPost = () => {
    if (!editablePost) return

    navigator.clipboard.writeText(editablePost)
    setCopiedPost(true)
    setSuccess('Post copied to clipboard!')
    setTimeout(() => {
      setCopiedPost(false)
      setSuccess('')
    }, 2000)
  }

  const handleDownloadImage = () => {
    const imageUrl = moduleOutputs?.artifact_files?.[0]?.file_url
    if (!imageUrl) return

    const link = document.createElement('a')
    link.href = imageUrl
    link.download = moduleOutputs?.artifact_files?.[0]?.file_name || 'linkedin-post-image.png'
    link.target = '_blank'
    link.click()
    setSuccess('Image download started!')
    setTimeout(() => setSuccess(''), 2000)
  }

  const characterCount = editablePost?.length ?? 0
  const isOverLimit = characterCount > 3000

  return (
    <div style={THEME_VARS} className="min-h-screen bg-gradient-to-br from-[hsl(30,50%,97%)] via-[hsl(20,45%,95%)] to-[hsl(40,40%,96%)] font-sans tracking-tight">
      {/* Header */}
      <header className="border-b border-border/50 backdrop-blur-lg bg-white/60 sticky top-0 z-50">
        <div className="max-w-[1600px] mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground tracking-tight">LinkedIn Post Generator</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Create engaging promotional content with AI-powered visuals</p>
          </div>
          <div className="flex items-center gap-3">
            <Label htmlFor="sample-toggle" className="text-sm font-medium text-foreground cursor-pointer">Sample Data</Label>
            <button
              id="sample-toggle"
              onClick={() => setUseSampleData(!useSampleData)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${useSampleData ? 'bg-primary' : 'bg-muted'}`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${useSampleData ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-[1600px] mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left Panel - Input Form (40%) */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="backdrop-blur-[16px] bg-white/75 border-white/[0.18] shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg font-semibold">Promotional Brief</CardTitle>
                <CardDescription>Fill in the details to generate your LinkedIn post</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                {/* Product/Service */}
                <div className="space-y-2">
                  <Label htmlFor="product" className="text-sm font-medium">Product or Service</Label>
                  <Input
                    id="product"
                    placeholder="What are you promoting?"
                    value={product}
                    onChange={(e) => setProduct(e.target.value)}
                    className="h-[60px] bg-background/80 border-border/60 focus:ring-primary"
                  />
                </div>

                {/* Key Benefits */}
                <div className="space-y-2">
                  <Label htmlFor="benefits" className="text-sm font-medium">Key Benefits</Label>
                  <Textarea
                    id="benefits"
                    placeholder="List 2-3 main selling points (one per line)"
                    value={benefits}
                    onChange={(e) => setBenefits(e.target.value)}
                    className="min-h-[100px] max-h-[120px] resize-none bg-background/80 border-border/60 focus:ring-primary"
                  />
                </div>

                {/* Target Audience */}
                <div className="space-y-2">
                  <Label htmlFor="audience" className="text-sm font-medium">Target Audience</Label>
                  <Select value={audience} onValueChange={setAudience}>
                    <SelectTrigger id="audience" className="h-[60px] bg-background/80 border-border/60">
                      <SelectValue placeholder="Select target audience" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Entrepreneurs">Entrepreneurs</SelectItem>
                      <SelectItem value="Marketers">Marketers</SelectItem>
                      <SelectItem value="Executives">Executives</SelectItem>
                      <SelectItem value="Developers">Developers</SelectItem>
                      <SelectItem value="General Business">General Business</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Call-to-Action */}
                <div className="space-y-2">
                  <Label htmlFor="cta" className="text-sm font-medium">Call-to-Action</Label>
                  <Select value={cta} onValueChange={setCta}>
                    <SelectTrigger id="cta" className="h-[60px] bg-background/80 border-border/60">
                      <SelectValue placeholder="Select CTA" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Learn More">Learn More</SelectItem>
                      <SelectItem value="Sign Up">Sign Up</SelectItem>
                      <SelectItem value="Book Demo">Book Demo</SelectItem>
                      <SelectItem value="Shop Now">Shop Now</SelectItem>
                      <SelectItem value="Contact Us">Contact Us</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Tone Selector */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Tone</Label>
                  <div className="flex flex-wrap gap-2">
                    {['Professional', 'Conversational', 'Inspirational', 'Bold'].map((t) => (
                      <button
                        key={t}
                        onClick={() => setTone(t)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${tone === t ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20' : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'}`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Generate Button */}
                <Button
                  onClick={handleGenerate}
                  disabled={loading}
                  className="w-full h-[56px] bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-base shadow-lg shadow-primary/20 transition-all hover:scale-[1.02]"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-5 w-5" />
                      Generate Post
                    </>
                  )}
                </Button>

                {/* Status Messages */}
                {error && (
                  <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                    <AlertCircle className="h-4 w-4 text-destructive mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-destructive">{error}</p>
                  </div>
                )}
                {success && (
                  <div className="flex items-start gap-2 p-3 rounded-lg bg-primary/10 border border-primary/20">
                    <Check className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-primary">{success}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Agent Info */}
            <Card className="backdrop-blur-[16px] bg-white/75 border-white/[0.18] shadow-sm">
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <div className={`h-2 w-2 rounded-full mt-1.5 ${loading ? 'bg-primary animate-pulse' : 'bg-muted'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-foreground">LinkedIn Content Agent</p>
                    <p className="text-xs text-muted-foreground mt-0.5">AI-powered promotional content with image generation</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Panel - Content Preview (60%) */}
          <div className="lg:col-span-3 space-y-6">
            {!response && !useSampleData ? (
              <Card className="backdrop-blur-[16px] bg-white/75 border-white/[0.18] shadow-lg">
                <CardContent className="pt-12 pb-12 text-center">
                  <div className="max-w-md mx-auto">
                    <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                      <Send className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">Ready to Create Your Post?</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">Fill in your promotional brief and click "Generate Post" to create engaging LinkedIn content with AI-powered visuals.</p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <>
                {/* Post Preview Card */}
                <Card className="backdrop-blur-[16px] bg-white/75 border-white/[0.18] shadow-lg">
                  <CardHeader className="border-b border-border/30">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg font-semibold">Post Preview</CardTitle>
                        <CardDescription>Edit your post directly below</CardDescription>
                      </div>
                      <Badge variant={isOverLimit ? 'destructive' : 'secondary'} className="text-xs">
                        {characterCount} / 3000
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="space-y-4">
                      {/* LinkedIn-styled post preview */}
                      <div className="border border-border/40 rounded-xl p-4 bg-background/50">
                        <div className="flex items-start gap-3 mb-4">
                          <div className="h-12 w-12 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center flex-shrink-0">
                            <span className="text-lg font-semibold text-primary">You</span>
                          </div>
                          <div className="flex-1">
                            <p className="font-semibold text-sm text-foreground">Your Company</p>
                            <p className="text-xs text-muted-foreground">Just now • Promoted</p>
                          </div>
                        </div>

                        <Textarea
                          value={editablePost}
                          onChange={(e) => setEditablePost(e.target.value)}
                          className="min-h-[200px] resize-none border-0 bg-transparent p-0 focus:ring-0 text-sm leading-relaxed"
                          style={{ lineHeight: '1.55' }}
                        />

                        {response?.tone_applied && (
                          <div className="mt-3 pt-3 border-t border-border/30">
                            <Badge variant="secondary" className="text-xs">
                              {response.tone_applied} Tone
                            </Badge>
                          </div>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-wrap gap-2">
                        <Button
                          onClick={handleCopyPost}
                          variant="outline"
                          className="flex-1 min-w-[140px] h-[48px] border-border/60 hover:bg-primary/5"
                        >
                          {copiedPost ? (
                            <>
                              <Check className="mr-2 h-4 w-4 text-primary" />
                              Copied!
                            </>
                          ) : (
                            <>
                              <Copy className="mr-2 h-4 w-4" />
                              Copy Post
                            </>
                          )}
                        </Button>
                        <Button
                          onClick={handleDownloadImage}
                          variant="outline"
                          disabled={!moduleOutputs?.artifact_files?.[0]?.file_url}
                          className="flex-1 min-w-[140px] h-[48px] border-border/60 hover:bg-primary/5"
                        >
                          <Download className="mr-2 h-4 w-4" />
                          Download Image
                        </Button>
                        <Button
                          onClick={handleGenerate}
                          variant="outline"
                          disabled={loading}
                          className="flex-1 min-w-[140px] h-[48px] border-border/60 hover:bg-primary/5"
                        >
                          <RefreshCw className="mr-2 h-4 w-4" />
                          Regenerate All
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* AI Generated Image */}
                {moduleOutputs?.artifact_files?.[0]?.file_url && !imageError && (
                  <Card className="backdrop-blur-[16px] bg-white/75 border-white/[0.18] shadow-lg overflow-hidden">
                    <CardHeader>
                      <CardTitle className="text-lg font-semibold">AI Generated Image</CardTitle>
                      <CardDescription>LinkedIn recommended aspect ratio (1.91:1)</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="rounded-lg overflow-hidden border border-border/40 shadow-md" style={{ aspectRatio: '1.91/1' }}>
                        <img
                          src={moduleOutputs.artifact_files[0].file_url}
                          alt="Generated promotional image"
                          className="w-full h-full object-cover"
                          onError={() => setImageError(true)}
                        />
                      </div>
                      {response?.ai_image_prompt && (
                        <div className="mt-4 p-3 rounded-lg bg-muted/50 border border-border/30">
                          <p className="text-xs font-medium text-muted-foreground mb-1">Image Prompt:</p>
                          <p className="text-xs text-foreground leading-relaxed">{response.ai_image_prompt}</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                {/* Stock Suggestions */}
                {Array.isArray(response?.stock_suggestions) && response.stock_suggestions.length > 0 && (
                  <Card className="backdrop-blur-[16px] bg-white/75 border-white/[0.18] shadow-lg">
                    <CardHeader>
                      <CardTitle className="text-lg font-semibold">Alternative Stock Image Concepts</CardTitle>
                      <CardDescription>Consider these stock photo ideas for your post</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {response.stock_suggestions.map((suggestion, idx) => (
                          <div
                            key={idx}
                            className="p-4 rounded-lg border border-border/40 bg-gradient-to-br from-background/80 to-muted/30 hover:shadow-md transition-shadow"
                          >
                            <h4 className="font-semibold text-sm text-foreground mb-2">{suggestion.title}</h4>
                            <p className="text-xs text-muted-foreground leading-relaxed mb-3">{suggestion.description}</p>
                            <div className="flex flex-wrap gap-1">
                              {suggestion.style_keywords?.split(',').map((keyword, i) => (
                                <Badge key={i} variant="secondary" className="text-xs px-2 py-0.5">
                                  {keyword.trim()}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
